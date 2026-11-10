"""X 投稿サービス（dmm-x-affiliate-bot から移植・portal 向けに調整）。"""

from __future__ import annotations

import io
import json
import logging
import os
import random
import time
from datetime import datetime, timezone
from urllib.parse import urljoin

import requests

from twitter_api.safe_post import safe_post_tweet
from twitter_api.text_limits import (
    TWEET_MAX_WEIGHTED,
    clip_text_weighted,
    twitter_weighted_length,
)
from twitter_api.twitter_client import get_clients

logger = logging.getLogger(__name__)

# promo_reply: 親投稿後のリプ待機秒数（環境変数で上書き可）
DEFAULT_REPLY_WAIT_SECONDS_RANGE = (180, 720)


def reply_wait_seconds_range() -> tuple[float, float]:
    raw = os.getenv("X_REPLY_WAIT_SECONDS_RANGE", "").strip()
    if raw:
        try:
            lo_s, hi_s = raw.split(",", 1)
            lo, hi = float(lo_s), float(hi_s)
            if lo > 0 and hi >= lo:
                return lo, hi
        except ValueError:
            logger.warning("X_REPLY_WAIT_SECONDS_RANGE が不正: %s", raw)
    return DEFAULT_REPLY_WAIT_SECONDS_RANGE


def site_url() -> str:
    return os.getenv("SITE_URL", "https://www.fanzaportal.com").rstrip("/")


def campaign_deadline_label(date_end: object) -> str:
    if not date_end:
        return ""
    try:
        dt_end = datetime.strptime(str(date_end), "%Y-%m-%d %H:%M:%S").replace(
            tzinfo=timezone.utc
        )
        days_left = (dt_end - datetime.now(timezone.utc)).days
        if days_left < 0:
            return "終了しました"
        if days_left == 0:
            return "今日まで！"
        return f"あと{days_left}日！"
    except Exception:
        return str(date_end)


def format_campaigns(campaigns: list | None) -> str:
    if not campaigns:
        return ""
    texts = []
    for c in campaigns:
        title = c.get("title")
        status = campaign_deadline_label(c.get("date_end"))
        texts.append(f"🎉 {title} {status}".strip())
    return "\n".join(texts)


def build_post_text(
    comment: str,
    summary: str,
    point: str,
    campaigns: list | None,
    affiliate_url: str = "",
) -> str:
    del affiliate_url  # リンクは link_placement で別途扱う
    parts = []
    if comment:
        parts.append(comment)
    if summary:
        parts.append(f"概要: {summary}")
    if point:
        parts.append(f"注目ポイント: {point}")

    campaign_text = format_campaigns(campaigns)
    if campaign_text:
        parts.append(campaign_text)

    return "\n\n".join(parts)


def build_portal_url(
    site: str,
    content_id: str,
    floor: str = "",
    service: str = "",
) -> str:
    base = site_url()
    if site == "dmm":
        return f"https://dmmportal.jp/{service}/{floor}/{content_id}"
    if floor:
        return f"{base}/{floor}/{content_id}"
    return f"{base}/{content_id}"


def build_portal_url_from_path(page_path: str) -> str:
    return urljoin(f"{site_url()}/", (page_path or "").lstrip("/"))


def pick_hashtag_block(
    site: str = "fanza",
    actresses: list | None = None,
    authors: list | None = None,
    *,
    content_type: str = "",
    rng: random.Random | None = None,
) -> str:
    """定型ハッシュタグの連投を避けるため、バリエーションから抽選。"""
    r = rng or random
    if site == "dmm" or content_type in {"comic", "digital_doujin", "photo"}:
        names = normalize(authors)
        selected = r.sample(names, k=min(2, len(names))) if names else []
        author_tags = " ".join(f"#{n}" for n in selected)
        choices = [
            "",
            "#マンガ",
            author_tags,
            f"#マンガ {author_tags}".strip(),
            "#FANZAPortal",
        ]
    else:
        names = normalize(actresses)
        selected = r.sample(names, k=min(1, len(names))) if names else []
        actress_tags = " ".join(f"#{n}" for n in selected)
        choices = [
            "",
            "#FANZA",
            actress_tags,
            f"#FANZA {actress_tags}".strip(),
            "#FANZAPortal",
            "#FANZA #無料",
        ]
    return r.choice(choices).strip()


_CTA_PARENT = [
    "気になった人はこちら【PR】",
    "詳細はこちら【PR】",
    "チェックするならここ【PR】",
    "紹介ページはこちら【PR】",
]

_CTA_REPLY_TEASE = [
    "詳細はリプで【PR】",
    "リンクはリプに置いたよ【PR】",
    "続きはリプ見てね【PR】",
    "気になる人はリプへ【PR】",
]

_REPLY_TEXTS = [
    "紹介した作品はここから【PR】\n{portal}",
    "こちらから読めます【PR】\n{portal}",
    "リンク置いとくね【PR】\n{portal}",
    "詳細ページはここ【PR】👇\n{portal}",
]


def pick_parent_cta(link_placement: str, *, rng: random.Random | None = None) -> str:
    r = rng or random
    if link_placement == "parent":
        return r.choice(_CTA_PARENT)
    if link_placement == "reply":
        return r.choice(_CTA_REPLY_TEASE)
    return ""


def pick_reply_text(portal: str, *, rng: random.Random | None = None) -> str:
    r = rng or random
    return r.choice(_REPLY_TEXTS).format(portal=portal)


def _fit_body_to_tweet_limit(body: str, suffixes: list[str]) -> str:
    """CTA・URL・ハッシュタグを残し、本文を加重280以内に収める。"""
    if not body:
        return ""
    suffix_text = "\n\n".join(suffixes)
    if not suffix_text:
        return clip_text_weighted(body, TWEET_MAX_WEIGHTED)
    reserved = twitter_weighted_length(suffix_text) + twitter_weighted_length("\n\n")
    budget = TWEET_MAX_WEIGHTED - reserved
    if budget <= 0:
        return ""
    return clip_text_weighted(body, budget)


def assemble_parent_post_text(
    body: str,
    hashtag_block: str,
    cta: str,
    *,
    portal: str = "",
    link_placement: str = "reply",
) -> str:
    """親ツイート本文を組み立てる（純粋関数・テスト用）。加重280以内。"""
    suffixes: list[str] = []
    if hashtag_block and hashtag_block.strip():
        suffixes.append(hashtag_block.strip())
    if cta and cta.strip():
        suffixes.append(cta.strip())
    if link_placement == "parent" and portal and str(portal).strip():
        suffixes.append(str(portal).strip())

    fitted_body = _fit_body_to_tweet_limit((body or "").strip(), suffixes)
    parts = [fitted_body] if fitted_body else []
    parts.extend(suffixes)
    return "\n\n".join(parts).strip()


def should_post_reply(link_placement: str, tweet_id: int | str | None) -> bool:
    """親成功かつ reply モードのときだけリプする。"""
    return link_placement == "reply" and tweet_id is not None and str(tweet_id).isdigit()


def upload_images_v1(api_v1, image_buffers: list[io.BytesIO]) -> list[str]:
    media_ids = []
    for buf in image_buffers:
        try:
            media = api_v1.media_upload(filename=buf.name, file=buf)
            media_ids.append(media.media_id_string)
            logger.info("アップロード成功: %s", buf.name)
        except Exception as e:
            logger.error("アップロード失敗: %s → %s", buf.name, e)
    return media_ids


def fetch_image_buffer_from_url(url: str) -> io.BytesIO:
    response = requests.get(url, timeout=30)
    response.raise_for_status()
    buffer = io.BytesIO(response.content)
    buffer.name = "cover.jpg"
    return buffer


def normalize(actresses):
    if actresses is None:
        return []

    if isinstance(actresses, str):
        actresses = actresses.strip()
        if actresses.startswith("[") and actresses.endswith("]"):
            try:
                actresses = json.loads(actresses)
            except Exception:
                actresses = [actresses]
        else:
            actresses = [actresses]

    if not isinstance(actresses, list):
        actresses = [actresses]

    names = []
    for a in actresses:
        if isinstance(a, dict):
            names.append(a.get("name"))
        else:
            names.append(str(a))

    return [n for n in names if n and str(n).strip()]


def post_casual_twitter(
    text: str,
    account: str = "1",
) -> tuple[bool, str, str | None]:
    """雑談テキストのみ投稿（メディア・URLなし）。"""
    _, client_v2 = get_clients(account)
    body = (text or "").strip()
    if not body:
        return False, "雑談本文が空", None
    try:
        tweet_id = safe_post_tweet(client_v2, body)
        if not tweet_id:
            return False, "雑談投稿に失敗", None
        return True, "投稿成功", str(tweet_id)
    except Exception as e:
        logger.error("雑談投稿エラー: %s", e)
        return False, str(e), None


def post_portal_item(
    *,
    title: str,
    body: str | None = None,
    image_url: str | None = None,
    portal_url: str,
    account: str = "1",
    link_placement: str = "reply",
    content_type: str = "videoa",
    actresses: list | None = None,
    authors: list | None = None,
    dry_run: bool = False,
    reply_wait: bool = True,
) -> tuple[bool, str, str | None]:
    """portal の sns_post_queue 1件を投稿する。

    Returns:
        (ok, message, parent_tweet_id)
    """
    comment_parts = [title.strip()] if title and title.strip() else []
    if body and body.strip():
        comment_parts.append(body.strip())
    comment = "\n\n".join(comment_parts)

    hashtag_block = pick_hashtag_block(
        site="fanza",
        actresses=actresses,
        authors=authors,
        content_type=content_type,
    )
    cta = pick_parent_cta(link_placement)
    post_text = assemble_parent_post_text(
        comment,
        hashtag_block,
        cta,
        portal=portal_url,
        link_placement=link_placement,
    )

    logger.info(
        "ポスト組み立て (加重=%s/%s) placement=%s: %s",
        twitter_weighted_length(post_text),
        TWEET_MAX_WEIGHTED,
        link_placement,
        post_text,
    )

    if dry_run:
        if should_post_reply(link_placement, "1"):
            logger.info("dry-run reply: %s", pick_reply_text(portal_url))
        return True, "dry-run", None

    api_v1, client_v2 = get_clients(account)
    media_ids: list[str] = []
    if image_url:
        try:
            buf = fetch_image_buffer_from_url(image_url)
            media_ids = upload_images_v1(api_v1, [buf])
        except Exception as e:
            logger.error("カバー画像アップロード失敗: %s", e)

    tweet_id = safe_post_tweet(client_v2, post_text, media_ids or None)
    if not tweet_id:
        return False, "親ツイート投稿に失敗", None

    if should_post_reply(link_placement, tweet_id):
        if reply_wait:
            wait_lo, wait_hi = reply_wait_seconds_range()
            wait_time = random.uniform(wait_lo, wait_hi)
            logger.info("リプ待機 %.0f 秒", wait_time)
            time.sleep(wait_time)
        reply_text = pick_reply_text(portal_url)
        reply_id = safe_post_tweet(client_v2, reply_text, reply_to=tweet_id)
        logger.info("リプ投稿完了 reply_id=%s", reply_id)

    return True, "投稿成功", str(tweet_id)


def post_full_twitter(
    comment: str,
    title: str,
    image_urls: list[str] | None = None,
    affiliate_url: str = "",
    image_large_url: str = "",
    image_small_url: str = "",
    point: str = "",
    summary: str = "",
    account: str = "1",
    campaigns: list | None = None,
    content_id: str = "",
    site: str = "fanza",
    floor: str = "",
    service: str = "",
    authors: list | None = None,
    actresses: list | None = None,
    link_placement: str = "reply",
    **_kwargs,
) -> tuple[bool, str]:
    """作品紹介投稿（affiliate-bot 互換ラッパー）。"""
    del title, image_urls, affiliate_url  # comment に集約済み / URL は portal で扱う
    portal = build_portal_url(site, content_id, floor=floor, service=service)
    body = build_post_text(comment, summary, point, campaigns)
    image_url = image_large_url or image_small_url or None
    ok, message, _tweet_id = post_portal_item(
        title="",
        body=body,
        image_url=image_url,
        portal_url=portal,
        account=account,
        link_placement=link_placement,
        actresses=actresses,
        authors=authors,
    )
    return ok, message
