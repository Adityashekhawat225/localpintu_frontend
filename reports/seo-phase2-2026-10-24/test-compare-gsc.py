"""Synthetic tool tests only; these fixtures are NOT LocalPintu search data."""
import importlib.util
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('compare_gsc', Path(__file__).with_name('compare-gsc.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ExportComparisonTests(unittest.TestCase):
    def test_missing_query_is_not_zero(self):
        rows = module.compare({'example': {'clicks': 5, 'impressions': 100, 'position': 7, 'ctr': .05}}, {})
        self.assertEqual(rows[0]['current_clicks'], '')
        self.assertEqual(rows[0]['click_change'], '')
        self.assertIn('not reported', rows[0]['coverage'])

    def test_fractional_position_and_ctr(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'fixture.csv'
            path.write_text('Top queries,Clicks,Impressions,CTR,Position\nexample,10,200,99%,10.5\n', encoding='utf-8')
            data = module.read_export(path, 'query')
            self.assertEqual(data['example']['ctr'], .05)
            self.assertEqual(module.compare(data, data)[0]['position_bucket'], '11-20')
            self.assertEqual(module.compare(data, data)[0]['click_change'], 0)

    def test_bad_or_duplicate_data_fails(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'fixture.csv'
            for body in ['Top queries,Clicks,Impressions,Position\na,10,2,5\n', 'Top queries,Clicks,Impressions,Position\na,1,2,5\na,1,2,5\n']:
                path.write_text(body, encoding='utf-8')
                with self.assertRaises(ValueError):
                    module.read_export(path, 'query')

    def test_position_boundaries(self):
        for position, bucket in [(4,'4-10'),(10,'4-10'),(20,'11-20'),(30,'21-30'),(31,'outside target')]:
            data = {'example': {'clicks': 0, 'impressions': 1, 'position': position, 'ctr': 0}}
            self.assertEqual(module.compare({}, data)[0]['position_bucket'], bucket)


if __name__ == '__main__':
    unittest.main()
