"""Summarize a Search Console page-by-query CSV for the 20 Jaipur guides."""

import argparse
import csv
import json
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlsplit


def analyze(stream, slugs):
    reader = csv.DictReader(stream)
    fields = {name.strip().lower(): name for name in reader.fieldnames or []}
    required = {"page", "query", "clicks", "impressions", "position"}
    if not required <= fields.keys():
        raise ValueError("Expected Page, Query, Clicks, Impressions and Position columns.")
    owned = {f"https://localpintu.com/blogs/{slug}" for slug in slugs}
    queries = defaultdict(set)
    pages = defaultdict(list)
    seen = set()
    for row in reader:
        page = row[fields["page"]].strip().rstrip("/")
        query = row[fields["query"]].strip()
        if not query or urlsplit(page).hostname not in {"localpintu.com", "www.localpintu.com"}:
            continue
        key = page, query
        if key in seen:
            raise ValueError("Expected one row per page and query. Remove other export dimensions.")
        seen.add(key)
        clicks = int(row[fields["clicks"]].replace(",", ""))
        impressions = int(row[fields["impressions"]].replace(",", ""))
        position = float(row[fields["position"]])
        if not 0 <= clicks <= impressions or not 0 < position < float("inf"):
            raise ValueError(f"Invalid search metrics for {page!r}, {query!r}.")
        if impressions:
            queries[query].add(page)
        if page in owned:
            pages[page].append({"query": query, "clicks": clicks, "impressions": impressions,
                                "ctr": clicks / impressions if impressions else None, "position": position})
    return {page: {"queries": sorted(pages[page], key=lambda item: -item["impressions"]),
                   "shared_queries": {item["query"]: sorted(queries[item["query"]] - {page})
                                      for item in pages[page] if page in queries[item["query"]]
                                      and len(queries[item["query"]]) > 1}}
            for page in sorted(owned)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    args = parser.parse_args()
    covers = Path(__file__).resolve().parents[1] / "src/data/jaipurApplianceCovers.json"
    with args.export.open(encoding="utf-8-sig", newline="") as stream:
        result = analyze(stream, json.loads(covers.read_text(encoding="utf-8")))
    print(json.dumps(result, indent=2, ensure_ascii=True))
