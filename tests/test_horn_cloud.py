"""Exercise artifact separation and review binding without pushing to GitHub."""
from pathlib import Path
import sys
import tempfile
import unittest
from urllib.parse import parse_qs, urlsplit
import hashlib

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from horn_cloud import BUNDLE, approval_id, package, preview_link
from horn_source import paragraph


class CloudTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.work = root / 'private'
        self.work.mkdir()
        for name in BUNDLE:
            (self.work / name).write_text('Sample approved ' + name)
        self.output = root / 'handoff'
        self.main, self.pages = 'a' * 40, 'b' * 40
        self.code = approval_id(self.work, self.main, self.pages)

    def bundle(self, status='REVIEW', approved=None):
        package(status, self.work, self.output, self.main, self.pages, approved)

    def files(self):
        return {p.name for p in self.output.iterdir()}

    def test_private_preview(self):
        self.bundle()
        self.assertEqual(self.files(), {'preview.html', 'review.html'})
        self.assertNotIn('approval.txt', self.files())

    def test_approved_handoff_has_no_review_files(self):
        self.bundle(approved=self.code)
        self.assertEqual(self.files(), {'records.js', 'baseline.json'})

    def test_hold_has_no_approval(self):
        self.bundle('BLOCKED')
        self.assertEqual(self.files(), {'review.html'})

    def test_no_change(self):
        self.bundle('CURRENT')
        self.assertFalse(self.output.exists())

    def test_journey_features_become_source_groups(self):
        for module, link in [('walkJournal', 'walks'), ('shaftViews', 'ledger87'),
                             ('travelStops', 'sites89'), ('clippedLine', 'giants'),
                             ('museumPair', 'program')]:
            self.assertIn(link, paragraph('~' + module)[1:].split(','))

    def test_private_link_for_exact_data(self):
        base = 'https://example.viewer.chatgpt.site'
        modules = ['data.js?v=2', 'press.js']
        def make(state='REVIEW', target=base, files=modules):
            return preview_link(state, target, '54321', self.main, self.work, files)
        text = make()
        url = text.split('](')[1].split(')')[0]
        params = parse_qs(urlsplit(url).query)
        expected = hashlib.sha256((self.work / 'records.js').read_bytes()).hexdigest()
        self.assertEqual(params, dict(rev=[self.main], data=[expected], review=['54321'],
                                      src=[','.join(modules)]))
        self.assertNotIn(self.code, text)
        self.assertNotIn('Sample approved', text)
        self.assertNotIn('src=', make('CURRENT'))
        self.assertEqual(make('BLOCKED'), '')
        self.assertEqual(make(target=None), '')
        for target in ('https://example.org', base + '/path', base + '?query='):
            with self.assertRaises(ValueError):
                make(target=target)
        for files in (['app.js'], ['data.js', 'app.js'], ['data.js', '../other.js']):
            with self.assertRaises(ValueError):
                make(files=files)

    def test_no_invalid_public_output(self):
        for status in ('BLOCKED', 'CURRENT', 'PENDING'):
            with self.assertRaises(ValueError):
                self.bundle(status, self.code)
        for invalid in ('', 'deadbeef', '0' * 64):
            with self.assertRaises(ValueError):
                self.bundle(approved=invalid)
        self.assertFalse(self.output.exists())

    def test_any_change_invalidates_approval(self):
        for name in BUNDLE:
            p = self.work / name
            saved = p.read_bytes()
            p.write_bytes(saved + b'x')
            with self.assertRaises(ValueError):
                self.bundle(approved=self.code)
            p.write_bytes(saved)
        for main, pages in [('c' * 40, self.pages), (self.main, 'd' * 40)]:
            with self.assertRaises(ValueError):
                package('REVIEW', self.work, self.output, main, pages, self.code)
        self.assertFalse(self.output.exists())


if __name__ == '__main__':
    unittest.main()
