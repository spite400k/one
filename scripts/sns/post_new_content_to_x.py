#!/usr/bin/env python3
"""
sns_post_queue の pending を X API で投稿する。

投稿ロジックは dmm-x-affiliate-bot の twitter_api を移植したもの。
デフォルトは「親ツイート（本文＋画像）→ 遅延リプで portal URL」。

使い方:
  cd scripts/sns
  python -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt
  cp .env.example .env
  python post_new_content_to_x.py --dry-run
  python post_new_content_to_x.py --limit 3

  # 親に URL を載せる場合
  python post_new_content_to_x.py --link-placement parent

  # リプ待機を短縮（検証用）
  X_REPLY_WAIT_SECONDS_RANGE=1,2 python post_new_content_to_x.py --limit 1
"""

from __future__ import annotations

import argparse
import logging
import os
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from dotenv import load_dotenv
from supabase import Client, create_client

from twitter_api.tweet_service import (
    build_portal_url_from_path,
    post_portal_item,
)

LOGGER = logging.getLogger("sns.x")


@dataclass(frozen=True)
class QueueItem:
    id: int
    content_type: str
    content_id: str
    title: str
    body: str | None
    image_url: str | None
    page_path: str


def env(name: str, default: str | None = None) -> str:
    value = os.getenv(name, default)
    if value is None or value == "":
        raise RuntimeError(f"環境変数 {name} が未設定です")
    return value


def build_supabase() -> Client:
    return create_client(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"))


def fetch_pending(client: Client, limit: int) -> list[QueueItem]:
    res = (
        client.table("sns_post_queue")
        .select("id,content_type,content_id,title,body,image_url,page_path")
        .eq("status", "pending")
        .order("created_at", desc=False)
        .limit(limit)
        .execute()
    )
    rows: list[dict[str, Any]] = res.data or []
    return [
        QueueItem(
            id=int(row["id"]),
            content_type=str(row["content_type"]),
            content_id=str(row["content_id"]),
            title=str(row["title"]),
            body=row.get("body"),
            image_url=row.get("image_url"),
            page_path=str(row["page_path"]),
        )
        for row in rows
    ]


def mark_posted(client: Client, item_id: int, tweet_id: str) -> None:
    client.table("sns_post_queue").update(
        {
            "status": "posted",
            "x_tweet_id": tweet_id,
            "posted_at": datetime.now(timezone.utc).isoformat(),
            "error_message": None,
        }
    ).eq("id", item_id).execute()


def mark_error(client: Client, item_id: int, message: str) -> None:
    client.table("sns_post_queue").update(
        {
            "status": "error",
            "error_message": message[:500],
        }
    ).eq("id", item_id).execute()


def process_queue(
    limit: int,
    dry_run: bool,
    link_placement: str,
    account: str,
) -> int:
    client = build_supabase()
    items = fetch_pending(client, limit=limit)
    if not items:
        LOGGER.info("pending なし")
        return 0

    posted = 0
    for item in items:
        portal_url = build_portal_url_from_path(item.page_path)
        LOGGER.info(
            "queue=%s type=%s path=%s portal=%s",
            item.id,
            item.content_type,
            item.page_path,
            portal_url,
        )

        try:
            ok, message, tweet_id = post_portal_item(
                title=item.title,
                body=item.body,
                image_url=item.image_url,
                portal_url=portal_url,
                account=account,
                link_placement=link_placement,
                content_type=item.content_type,
                dry_run=dry_run,
            )
            if dry_run:
                continue
            if not ok or not tweet_id:
                mark_error(client, item.id, message or "投稿失敗")
                continue
            mark_posted(client, item.id, tweet_id)
            LOGGER.info("posted tweet_id=%s queue=%s", tweet_id, item.id)
            posted += 1
        except Exception as exc:  # noqa: BLE001 - キュー単位で継続
            LOGGER.exception("failed queue=%s", item.id)
            if not dry_run:
                mark_error(client, item.id, str(exc))

    return posted


def main(argv: list[str] | None = None) -> int:
    load_dotenv()
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
    )

    parser = argparse.ArgumentParser(
        description="Post pending sns_post_queue items to X (ported from dmm-x-affiliate-bot)"
    )
    parser.add_argument("--limit", type=int, default=5, help="一度に処理する最大件数")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="投稿せず組み立て結果だけ表示",
    )
    parser.add_argument(
        "--link-placement",
        choices=("reply", "parent"),
        default=os.getenv("X_LINK_PLACEMENT", "reply"),
        help="portal URL の置き場（default: reply）",
    )
    parser.add_argument(
        "--account",
        default=os.getenv("X_ACCOUNT", "1"),
        help="認証アカウント番号（API_KEY_{n} 系を使う場合）",
    )
    args = parser.parse_args(argv)

    try:
        process_queue(
            limit=args.limit,
            dry_run=args.dry_run,
            link_placement=args.link_placement,
            account=args.account,
        )
    except Exception as exc:  # noqa: BLE001
        LOGGER.error("%s", exc)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
