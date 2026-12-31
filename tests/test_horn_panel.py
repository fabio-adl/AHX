"""Permission, privacy and matching checks for the browser review."""
from pathlib import Path
import json
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from horn_panel import ACTIONS, panel, panel_parts, pending_run


class PanelTests(unittest.TestCase):
    def setUp(self):
        self.edition, self.main = 'a' * 64, 'b' * 40
        self.job = {'name': 'Editorial approval ' + self.edition, 'conclusion': None}
        self.run = dict(id=12, run_attempt=1, status='waiting', head_branch='main',
                        head_sha=self.main, path='.github/workflows/horn-release.yml',
                        repository={'full_name': 'fabio-adl/AHX'})
        self.link = ACTIONS + '/runs/12'
        self.events = [('Update', 'stories', 'news', 'title', 'One', 'Two'),
                       ('Add', 'people', 'person', 'New item', None, ['Name', 'Role', 'Bio', 'Book'])]

    def lookup(self, **updates):
        def api(path):
            if path == 'runs/12/jobs':
                return {'jobs': [self.job]}
            self.assertIn('status=waiting', path)
            return {'workflow_runs': [self.run | updates]}
        return pending_run(self.main, self.edition, api)

    def test_only_correct_pending_edition(self):
        self.assertEqual(self.lookup(), self.link)
        for field, value in [('head_sha', 'c'*40), ('run_attempt', 2), ('status', 'completed'),
                             ('path', 'other.yml'), ('head_branch', 'other'),
                             ('repository', {'full_name': 'other/AHX'})]:
            self.assertIsNone(self.lookup(**{field: value}))
        self.job['conclusion'] = 'cancelled'
        self.assertIsNone(self.lookup())
        self.job.update(name='Editorial approval ' + 'a' * 63 + 'd', conclusion=None)
        self.assertIsNone(self.lookup())

    def test_panel_previews_and_controls(self):
        result = panel('REVIEW', self.events, self.link)
        for item in (self.link, 'One', 'Two', 'Bio', '<details>', '2 changes', 'Review deployments'):
            self.assertIn(item, result)
        self.assertNotIn('approval.txt', result)
        self.assertNotIn(self.edition, result)
        for status in ('CURRENT', 'BLOCKED'):
            self.assertNotIn(self.link, panel(status, self.events, self.link))
        self.assertNotIn('Approve and deploy', panel('REVIEW', self.events, None))
        self.assertNotIn(self.link, panel('REVIEW', self.events + [('Hold', 'stories', 's', 'x', None, None)], self.link))
        with self.assertRaises(ValueError):
            panel('REVIEW', self.events, 'https://example.org/')

    def test_markup_is_inert(self):
        events = [('Add', 'stories', 's', 'New item', None, {
            'title': '![image](elsewhere) | @team', 'body': ['<summary>unexpected</summary>']})]
        html = panel('REVIEW', events, self.link)
        for unsafe in ('![', '@team', '<summary>unexpected', ' | @'):
            self.assertNotIn(unsafe, html)

    def test_readable_story_headings_and_no_partial_approval(self):
        story = ('Add', 'stories', 'sample', 'New item', None,
                 dict(title='A story', body=['@A heading', 'First paragraph', '~paper,image']))
        result = panel('REVIEW', [story], self.link)
        self.assertIn('<b>A heading</b>', result)
        self.assertIn('Illustrations · paper,image', result)
        self.assertLess(result.index('</details>'), result.index(self.link))
        parts = panel_parts('REVIEW', [story] * 121, self.link)
        self.assertEqual(len(parts), 3)
        self.assertEqual([p.count('<details>') for p in parts], [50, 50, 21])
        self.assertNotIn(self.link, ''.join(parts[:-1]))
        self.assertIn(self.link, parts[-1])
        self.assertTrue(all(len(p.encode()) < 34_000 for p in parts))

    def test_required_review(self):
        workflow = (ROOT/'.github/workflows/horn-release.yml').read_text()
        self.assertIn('environment: horn-publication', workflow)
        self.assertNotIn('inputs.approval', workflow)
        check = workflow.split("jq -e '")[1].split("' >/dev/null")[0]
        good = dict(state='approved', user={'id': 175033677},
                    environments=[{'name': 'horn-publication', 'id': 32783358439}])
        for data, expected in [([], False), ([good], True), ([good | {'user': {'id': 123}}], False),
                               ([good | {'state': 'rejected'}], False),
                               ([good | {'environments': [{'name': 'horn-publication', 'id': 7}]}], False)]:
            proc = subprocess.run(['jq', '-e', check], input=json.dumps(data), text=True, capture_output=True)
            self.assertEqual(proc.returncode == 0, expected)


if __name__ == '__main__':
    unittest.main()
