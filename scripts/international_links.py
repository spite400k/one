#!/usr/bin/env python3
"""
作品タイトルから ZenMarket / Play-Asia の検索リンクを一括生成する CLI。

使い方:
  python scripts/international_links.py "作品タイトル"
  python scripts/international_links.py --csv titles.csv
  python scripts/international_links.py --stdin

CSV: 1列目=タイトル、2列目=service（任意）、3列目=floor（任意）

注: DMMウェブサービス利用規約対応のため、アフィリエイト ID は付与しない。
"""

from __future__ import annotations

import argparse
import csv
import re
import sys
import urllib.parse
from dataclasses import dataclass
from typing import Iterable

PLAYASIA_SEARCH_BASE = "https://www.play-asia.com/search"


@dataclass
class Row:
    title: str
    service: str = ""
    floor: str = ""


@dataclass
class Links:
    search_query: str
    zenmarket_url: str
    playasia_url: str
    zenmarket_store: str


def normalize_query(title: str) -> str:
    q = re.sub(r"[【】\[\]()（）]", " ", title)
    q = re.sub(r"\s+", " ", q).strip()
    return q[:80]


def resolve_store(service: str = "", floor: str = "") -> str:
    haystack = f"{service} {floor}".lower()
    if re.search(r"photo|dvd|video", haystack):
        return "mercari"
    if re.search(r"game", haystack):
        return "amazon"
    return "rakuten"


def build_zenmarket_url(title: str, service: str = "", floor: str = "") -> tuple[str, str]:
    q = normalize_query(title)
    store = resolve_store(service, floor)
    params = {"q": q}
    url = f"https://zenmarket.jp/cn/{store}.aspx?{urllib.parse.urlencode(params)}"
    return url, store


def build_playasia_url(title: str) -> str:
    q = normalize_query(title)
    slug = urllib.parse.quote(q).replace("%20", "+")
    return f"{PLAYASIA_SEARCH_BASE}/{slug}"


def build_links(row: Row) -> Links:
    q = normalize_query(row.title)
    zen_url, store = build_zenmarket_url(row.title, row.service, row.floor)
    return Links(
        search_query=q,
        zenmarket_url=zen_url,
        playasia_url=build_playasia_url(row.title),
        zenmarket_store=store,
    )


def iter_rows_from_csv(path: str) -> Iterable[Row]:
    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.reader(f)
        for row in reader:
            if not row:
                continue
            yield Row(
                title=row[0].strip(),
                service=row[1].strip() if len(row) > 1 else "",
                floor=row[2].strip() if len(row) > 2 else "",
            )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate search-based links (no affiliate IDs)"
    )
    parser.add_argument("titles", nargs="*", help="Product title(s)")
    parser.add_argument("--csv", help="CSV: title[,service,floor]")
    parser.add_argument("--stdin", action="store_true", help="Read titles from stdin")
    args = parser.parse_args()

    rows: list[Row] = [Row(title=t) for t in args.titles]
    if args.csv:
        rows.extend(iter_rows_from_csv(args.csv))
    if args.stdin:
        rows.extend(Row(title=line.strip()) for line in sys.stdin if line.strip())

    if not rows:
        parser.print_help()
        return 1

    print("search_query\tzenmarket_store\tzenmarket_url\tplayasia_url")
    for row in rows:
        links = build_links(row)
        print(
            f"{links.search_query}\t{links.zenmarket_store}\t{links.zenmarket_url}\t{links.playasia_url}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
