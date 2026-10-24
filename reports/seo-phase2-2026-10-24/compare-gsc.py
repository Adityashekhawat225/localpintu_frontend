"""Offline GSC table comparison. Never writes to the website or accesses accounts.
Use equivalent filters and complete periods. Absence from an export is not a zero.
"""
import argparse
import csv
from pathlib import Path


def read_export(path, dimension):
    aliases = {'query': ['query', 'queries', 'top queries'], 'page': ['page', 'pages', 'top pages']}[dimension]
    result = {}
    with Path(path).open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        fields = {name.strip().lower(): name for name in reader.fieldnames or []}
        key = next((fields[name] for name in aliases if name in fields), None)
        if not key or not all(name in fields for name in ['clicks', 'impressions', 'position']):
            raise ValueError('Expected dimension, Clicks, Impressions and Position columns (English GSC CSV export).')
        for row in reader:
            identity = row[key].strip()
            if not identity or identity in result:
                raise ValueError('Empty or duplicate dimension; supply an aggregated single-dimension export.')
            clicks = int(row[fields['clicks']].replace(',', ''))
            impressions = int(row[fields['impressions']].replace(',', ''))
            raw_position = row[fields['position']].strip()
            position = float(raw_position) if raw_position else None
            if clicks < 0 or impressions < 0 or clicks > impressions or (position is not None and position <= 0):
                raise ValueError('Invalid counts/position; verify the export format.')
            result[identity] = {'clicks': clicks, 'impressions': impressions, 'position': position,
                                'ctr': clicks / impressions if impressions else None}
    return result


def compare(old, current):
    rows = []
    for key in sorted(old.keys() | current.keys()):
        before, after = old.get(key), current.get(key)
        both = before is not None and after is not None
        position = after['position'] if after else None
        bucket = ('4-10' if 4 <= position <= 10 else '11-20' if 10 < position <= 20 else
                  '21-30' if 20 < position <= 30 else 'outside target') if position else 'DATA REQUIRED'
        rows.append({'query_or_page': key, 'old_clicks': before['clicks'] if before else '',
                     'current_clicks': after['clicks'] if after else '',
                     'click_change': after['clicks'] - before['clicks'] if both else '',
                     'old_impressions': before['impressions'] if before else '',
                     'current_impressions': after['impressions'] if after else '',
                     'old_position': before['position'] if before else '', 'current_position': position,
                     'old_ctr': before['ctr'] if before else '', 'current_ctr': after['ctr'] if after else '',
                     'position_bucket': bucket,
                     'coverage': 'both exports' if both else 'not reported in current export' if before else 'not reported in old export',
                     'action': 'Review intent, CTR and internal links within matching filters' if both else 'Check export truncation/anonymization before treating as lost/new'})
    return rows


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--old', required=True)
    parser.add_argument('--current', required=True)
    parser.add_argument('--dimension', choices=['query', 'page'], required=True)
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    output = Path(args.output).resolve()
    if output in [Path(args.old).resolve(), Path(args.current).resolve()]:
        parser.error('Output must not overwrite either input export.')
    rows = compare(read_export(args.old, args.dimension), read_export(args.current, args.dimension))
    if not rows:
        parser.error('Both exports are empty; no comparison produced.')
    with output.open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    print(f'Compared {len(rows)} rows. Absence is not zero; positions are period averages, not fixed live ranks.')
