#!/usr/bin/env python3
"""Lists the UI catalog entries that are due a recheck.

  python3 packs/ui/check_catalog.py                     check packs/ui/catalog.md
  python3 packs/ui/check_catalog.py --today 2027-06-01  check as if on that day
  python3 packs/ui/check_catalog.py OTHER.md            check another file

An entry is a table row. It is due when the row has no "checked YYYY-MM-DD", when that date
can't be read or is in the future, or when it is older than the limit: 90 days for a row that
names a version, as in "(0.2.5, checked 2026-12-06)", and 365 days for the rest.

Reads the one file. No network, no writes, no other programs. Exits 0 when nothing is due,
1 when something is, 2 when the file can't be read.
"""
import argparse
import datetime
import re
import sys
from pathlib import Path

DEFAULT_CATALOG = Path(__file__).resolve().parent / 'catalog.md'

# A pinned version goes out of date faster than a license or a maintainer does.
VERSIONED_LIMIT_DAYS = 90
STABLE_LIMIT_DAYS = 365

CHECKED_PATTERN = re.compile(r'checked (\d{4}-\d{2}-\d{2})')
# Only a version written next to the date counts, so "Safari 18.3" or "MPL-2.0" elsewhere in the
# row doesn't shorten the limit.
VERSION_PATTERN = re.compile(r'\d+\.\d+(\.\d+)*, checked \d{4}-\d{2}-\d{2}')
LINK_PATTERN = re.compile(r'\[([^\]]*)\]\([^)]*\)')
SEPARATOR_PATTERN = re.compile(r'^\|[\s:|-]+\|$')


class Entry:
    """One table row of the catalog."""

    def __init__(self, line_number, section, name, checked_text, has_version):
        self.line_number = line_number
        self.section = section
        self.name = name
        # None when the row has no "checked YYYY-MM-DD".
        self.checked_text = checked_text
        self.has_version = has_version


def parse_entries(text):
    """Returns an Entry for each table row, skipping header and separator rows."""
    entries = []
    section = None
    previous_was_table = False
    line_number = 0
    for raw_line in text.splitlines():
        line_number += 1
        line = raw_line.strip()
        if line.startswith('## '):
            section = line[3:].strip()
        if not line.startswith('|'):
            previous_was_table = False
            continue
        is_header = not previous_was_table
        previous_was_table = True
        if is_header or SEPARATOR_PATTERN.match(line):
            continue
        first_cell = line.strip('|').split('|')[0]
        name = LINK_PATTERN.sub(r'\1', first_cell).strip()
        checked_text = None
        match = CHECKED_PATTERN.search(line)
        if match:
            checked_text = match.group(1)
        has_version = VERSION_PATTERN.search(line) is not None
        entries.append(Entry(line_number, section, name, checked_text, has_version))
    return entries


def get_problem(entry, today):
    """Returns why the entry is due a recheck, or None when it is fresh."""
    if entry.checked_text is None:
        return 'no checked date'
    try:
        checked = datetime.date.fromisoformat(entry.checked_text)
    except ValueError:
        return 'checked date %s is not a real date' % entry.checked_text
    age_days = (today - checked).days
    if age_days < 0:
        return 'checked date %s is in the future' % entry.checked_text
    if entry.has_version:
        limit_days = VERSIONED_LIMIT_DAYS
    else:
        limit_days = STABLE_LIMIT_DAYS
    if age_days > limit_days:
        return 'stale: checked %s, %d days ago, limit %d' % (
            entry.checked_text, age_days, limit_days)
    return None


def check(text, today):
    """Returns (number of entries, report lines for the entries due a recheck)."""
    entries = parse_entries(text)
    lines = []
    for entry in entries:
        problem = get_problem(entry, today)
        if problem is not None:
            lines.append('line %d: %s [%s]: %s' % (
                entry.line_number, entry.name, entry.section, problem))
    return len(entries), lines


def main(argv=None):
    parser = argparse.ArgumentParser(description='List UI catalog entries due a recheck.')
    parser.add_argument('catalog', nargs='?', type=Path, default=DEFAULT_CATALOG)
    parser.add_argument('--today', type=datetime.date.fromisoformat, default=None,
                        help='check as if on this day (YYYY-MM-DD); the default is today')
    args = parser.parse_args(argv)
    today = args.today
    if today is None:
        today = datetime.date.today()
    try:
        text = args.catalog.read_text(encoding='utf-8')
    except OSError as error:
        print('Cannot read %s: %s' % (args.catalog, error), file=sys.stderr)
        return 2
    total, lines = check(text, today)
    if not lines:
        print('%s: all %d entries checked within the limit (as of %s).' % (
            args.catalog.name, total, today))
        return 0
    print('%s: %d of %d entries are due a recheck (as of %s).' % (
        args.catalog.name, len(lines), total, today))
    for line in lines:
        print('  ' + line)
    return 1


if __name__ == '__main__':
    sys.exit(main())
