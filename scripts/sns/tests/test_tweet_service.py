"""親/リプ配置・URL組み立て・キュー投稿 dry-run のテスト。"""

from __future__ import annotations

import random

from twitter_api.tweet_service import (
    assemble_parent_post_text,
    build_portal_url,
    build_portal_url_from_path,
    pick_parent_cta,
    pick_reply_text,
    post_portal_item,
    should_post_reply,
)


def test_build_portal_url_defaults_to_www(monkeypatch) -> None:
    monkeypatch.setenv("SITE_URL", "https://www.fanzaportal.com")
    assert (
        build_portal_url("fanza", "abc123", floor="videoa")
        == "https://www.fanzaportal.com/videoa/abc123"
    )
    assert (
        build_portal_url("dmm", "xyz", floor="comic", service="ebook")
        == "https://dmmportal.jp/ebook/comic/xyz"
    )


def test_build_portal_url_from_path(monkeypatch) -> None:
    monkeypatch.setenv("SITE_URL", "https://www.fanzaportal.com")
    assert (
        build_portal_url_from_path("/actress/1085397")
        == "https://www.fanzaportal.com/actress/1085397"
    )


def test_assemble_parent_puts_url_only_for_parent_mode() -> None:
    portal = "https://www.fanzaportal.com/videoa/cid"
    with_url = assemble_parent_post_text(
        "本文",
        "#FANZA",
        "詳細はこちら【PR】",
        portal=portal,
        link_placement="parent",
    )
    assert portal in with_url

    reply_mode = assemble_parent_post_text(
        "本文",
        "#FANZA",
        "詳細はリプで【PR】",
        portal=portal,
        link_placement="reply",
    )
    assert portal not in reply_mode
    assert "詳細はリプで【PR】" in reply_mode


def test_should_post_reply_only_when_parent_succeeded() -> None:
    assert should_post_reply("reply", 12345) is True
    assert should_post_reply("reply", "987") is True
    assert should_post_reply("reply", None) is False
    assert should_post_reply("parent", 12345) is False
    assert should_post_reply("reply", "not-an-id") is False


def test_pick_parent_cta_differs_by_placement() -> None:
    parent_cta = pick_parent_cta("parent", rng=random.Random(7))
    assert "リプ" not in parent_cta
    assert "【PR】" in parent_cta

    reply_cta = pick_parent_cta("reply", rng=random.Random(7))
    assert "リプ" in reply_cta


def test_pick_reply_text_contains_portal() -> None:
    portal = "https://www.fanzaportal.com/actress/1085397"
    text = pick_reply_text(portal, rng=random.Random(3))
    assert portal in text
    assert "【PR】" in text


def test_post_portal_item_dry_run() -> None:
    ok, message, tweet_id = post_portal_item(
        title="本郷愛さんの出演作品一覧を更新",
        body="人気作やプロフィールをまとめてチェックできます。",
        image_url=None,
        portal_url="https://www.fanzaportal.com/actress/1085397",
        link_placement="reply",
        content_type="actress",
        dry_run=True,
    )
    assert ok is True
    assert message == "dry-run"
    assert tweet_id is None
