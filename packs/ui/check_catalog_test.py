#!/usr/bin/env python3
"""Made-up cases for check_catalog.py: python3 packs/ui/check_catalog_test.py"""
import datetime
import unittest

import check_catalog

TODAY = datetime.date(2026, 12, 28)

HEADER = '''# Made-up catalog

## Kits

| Name | For | Tier | Verdict |
|---|---|---|---|
'''


def check_row(row):
    """Returns the report lines for a catalog holding just this row."""
    total, lines = check_catalog.check(HEADER + row + '\n', TODAY)
    assert total == 1, total
    return lines


class CheckCatalogTest(unittest.TestCase):

    def test_fresh_row_passes(self):
        lines = check_row('| [Fresh Kit](https://example.com) | Buttons | Default (MIT) | Keep (checked 2026-12-06) |')
        self.assertEqual(lines, [])

    def test_fresh_versioned_row_passes(self):
        lines = check_row('| Pinned Kit | Lint | Default (MIT) | Keep (1.2.3, checked 2026-12-06) |')
        self.assertEqual(lines, [])

    def test_missing_date_is_caught(self):
        lines = check_row('| [No Date Kit](https://example.com) | Icons | Default (MIT) | Keep |')
        self.assertEqual(lines, ['line 7: No Date Kit [Kits]: no checked date'])

    def test_stale_row_is_caught(self):
        lines = check_row('| Old Kit | Icons | Default (MIT) | Keep (checked 2025-12-27) |')
        self.assertEqual(lines, ['line 7: Old Kit [Kits]: stale: checked 2025-12-27, 366 days ago, limit 365'])

    def test_row_at_the_limit_passes(self):
        lines = check_row('| Edge Kit | Icons | Default (MIT) | Keep (checked 2025-12-28) |')
        self.assertEqual(lines, [])

    def test_versioned_row_goes_stale_after_90_days(self):
        lines = check_row('| Pinned Kit | Lint | Default (MIT) | Keep (1.2.3, checked 2026-09-28) |')
        self.assertEqual(lines, ['line 7: Pinned Kit [Kits]: stale: checked 2026-09-28, 91 days ago, limit 90'])

    def test_same_age_without_version_passes(self):
        lines = check_row('| Plain Kit | Lint | Default (MIT) | Keep (checked 2026-09-28) |')
        self.assertEqual(lines, [])

    def test_version_elsewhere_in_row_keeps_long_limit(self):
        lines = check_row('| Browser Kit | In Safari 18.3 | Default (MPL-2.0) | Keep (checked 2026-09-28) |')
        self.assertEqual(lines, [])

    def test_unreal_date_is_caught(self):
        lines = check_row('| Typo Kit | Icons | Default (MIT) | Keep (checked 2026-13-40) |')
        self.assertEqual(lines, ['line 7: Typo Kit [Kits]: checked date 2026-13-40 is not a real date'])

    def test_future_date_is_caught(self):
        lines = check_row('| Future Kit | Icons | Default (MIT) | Keep (checked 2027-01-05) |')
        self.assertEqual(lines, ['line 7: Future Kit [Kits]: checked date 2027-01-05 is in the future'])

    def test_table_without_verdict_column_is_checked(self):
        text = '## Effects\n\n| Name | For | Tier |\n|---|---|---|\n| Draw Kit | 2D | Default (MIT) |\n'
        total, lines = check_catalog.check(text, TODAY)
        self.assertEqual(total, 1)
        self.assertEqual(lines, ['line 5: Draw Kit [Effects]: no checked date'])

    def test_exit_codes(self):
        self.assertEqual(check_catalog.main(['/no/such/catalog.md']), 2)


if __name__ == '__main__':
    unittest.main()
