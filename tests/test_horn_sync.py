"""Offline checks. All candidate generation and approval tests use disposable copies."""
import copy
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import horn_sync as sync
from horn_source import Index, project


def sample():
    return {
        'sources': {'register': ['Letters', 'Manuscript', '1946', 'private-image',
                                 'Volume IV', 'Publication list.',
                                 'https://encyclopedia.adventist.org/article?id=8CAW',
                                 'MUST NEVER BE IMPORTED']},
        'stories': {}, 'readingOrder': [], 'people': {}, 'issues': {}, 'paths': {},
        'eras': [], 'readings': {}, 'diaryOrder': []
    }


class SourceTests(unittest.TestCase):
    def test_projection(self):
        data = sample()
        output = project(data)
        self.assertIn('hornRegister', output['records'])
        self.assertNotIn('register', output['records'])
        self.assertNotIn('MUST NEVER', json.dumps(output))
        self.assertNotIn('private-image', json.dumps(output))

    def test_bad_content(self):
        for idx, value in [(0, '<script>'), (4, 'smb://example'), (5, '/Volumes/private'),
                           (6, 'https://unknown.example/item')]:
            data = sample()
            data['sources']['register'][idx] = value
            with self.assertRaises(ValueError):
                project(data)
        with self.assertRaises(ValueError):
            Index().feed('<script src="https://elsewhere.invalid/scripts.js"></script>')

    def test_local_customizations(self):
        data = project(sample())
        base = sync.fingerprints(data)
        local = copy.deepcopy(data)
        local['records']['hornRegister']['title'] = 'Local title'
        data['records']['hornRegister']['context'] = 'New note'
        merged, events = sync.merge(local, base, data)
        self.assertEqual(merged['records']['hornRegister']['title'], 'Local title')
        self.assertEqual(merged['records']['hornRegister']['context'], 'New note')
        self.assertEqual([e[0] for e in events], ['Update'])
        data['records']['hornRegister']['title'] = 'Other title'
        self.assertIn('Hold', [e[0] for e in sync.merge(local, base, data)[1]])
        del data['records']['hornRegister']
        self.assertEqual(sync.merge(local, base, data)[1][0][0], 'Hold')


class ReviewTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for name in [*sync.DISPLAY, 'tools/horn_source.py', 'tools/horn_sync.py', 'records.js']:
            (self.root / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(sync.ROOT / name, self.root / name)
        shutil.copytree(sync.ROOT / 'assets', self.root / 'assets')
        self.code = (self.root / 'records.js').read_text()
        self.local = sync.read_records(self.code)
        self.upstream = project(sample())
        self.upstream['records']['hornRegister'] = {'title': self.local['records']['hornRegister']['title']}
        (self.root / sync.BASE).write_text(sync.baseline_text(sync.fingerprints(self.upstream)))

    def test_approval(self):
        self.assertEqual(sync.prepare(self.root, self.upstream), ('CURRENT', None))
        self.upstream['records']['hornRegister']['title'] = 'Test of an editorial correction'
        state, path = sync.prepare(self.root, self.upstream)
        self.assertEqual(state, 'REVIEW')
        self.assertIn('Test of an editorial correction', (path / 'preview.html').read_text())
        self.assertIn('preview.html#source/hornRegister', (path / 'review.html').read_text())
        self.assertEqual(sync.prepare(self.root, self.upstream), ('PENDING', path))
        self.assertEqual((self.root / 'records.js').read_text(), self.code)
        with self.assertRaises(ValueError):
            sync.prepare(self.root, self.upstream, 'wrong')
        newer = copy.deepcopy(self.upstream)
        newer['records']['hornRegister']['title'] = 'Changed after review'
        with self.assertRaises(ValueError):
            sync.prepare(self.root, newer, path.name)
        file = self.root / 'collections.js'
        local_view = file.read_bytes()
        file.write_bytes(local_view + b'\n')
        with self.assertRaises(ValueError):
            sync.prepare(self.root, self.upstream, path.name)
        file.write_bytes(local_view)
        review = (path / 'review.html').read_bytes()
        (path / 'review.html').write_text('Edited after review')
        with self.assertRaises(ValueError):
            sync.prepare(self.root, self.upstream, path.name)
        (path / 'review.html').write_bytes(review)
        self.assertEqual(sync.prepare(self.root, self.upstream, path.name)[0], 'APPLIED LOCALLY')
        self.assertEqual((self.root / 'records.js').read_bytes(), (path / 'records.js').read_bytes())
        self.assertEqual(sync.prepare(self.root, self.upstream), ('CURRENT', None))
        with self.assertRaises(ValueError):
            sync.prepare(self.root, self.upstream, path.name)

    def test_new_content_and_broken_refs(self):
        self.upstream['records']['exampleSource'] = dict(
            title='Example', type='Diary', research='exampleSource', url='',
            credit='Example credit', context='Summary only', date='1945')
        self.upstream['stories']['exampleStory'] = dict(
            title='Example', tag='Testing', year='1945', desc='Short description', body=['Text'],
            refs=['exampleSource'], people=['horn'])
        self.upstream['readingPaths']['examplePath'] = dict(
            title='Test path', desc='Examples', steps=['exampleStory'])
        result, path = sync.prepare(self.root, self.upstream)
        self.assertEqual(result, 'REVIEW')
        self.assertEqual((self.root / 'records.js').read_text(), self.code)
        self.upstream['stories']['exampleStory']['refs'] = ['missing']
        result, path = sync.prepare(self.root, self.upstream)
        self.assertEqual(result, 'BLOCKED')
        self.assertFalse((path / 'preview.html').exists())
        with self.assertRaises(ValueError):
            sync.prepare(self.root, self.upstream, path.name)

    def test_unknown_local_name_blocks(self):
        self.upstream['records']['register'] = {'title': 'Unrelated item'}
        state, path = sync.prepare(self.root, self.upstream)
        self.assertEqual(state, 'BLOCKED')
        self.assertFalse((path / 'records.js').exists())
        self.assertEqual((self.root / 'records.js').read_text(), self.code)


if __name__ == '__main__':
    unittest.main()
