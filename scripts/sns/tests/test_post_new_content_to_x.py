"""post_new_content_to_x のキュー処理（Supabase / X はモック）。"""

from __future__ import annotations

from unittest.mock import MagicMock, patch

import post_new_content_to_x as sut


def test_process_queue_marks_posted() -> None:
    item = sut.QueueItem(
        id=1,
        content_type="actress",
        content_id="1085397",
        title="本郷愛",
        body="出演作品一覧",
        image_url=None,
        page_path="/actress/1085397",
    )
    client = MagicMock()

    with (
        patch.object(sut, "build_supabase", return_value=client),
        patch.object(sut, "fetch_pending", return_value=[item]),
        patch.object(
            sut,
            "post_portal_item",
            return_value=(True, "投稿成功", "999"),
        ) as post_mock,
        patch.object(sut, "mark_posted") as mark_posted,
    ):
        posted = sut.process_queue(
            limit=1,
            dry_run=False,
            link_placement="reply",
            account="1",
        )

    assert posted == 1
    post_mock.assert_called_once()
    assert (
        post_mock.call_args.kwargs["portal_url"]
        == "https://www.fanzaportal.com/actress/1085397"
        or post_mock.call_args.kwargs["portal_url"].endswith("/actress/1085397")
    )
    mark_posted.assert_called_once_with(client, 1, "999")


def test_process_queue_dry_run_does_not_mark() -> None:
    item = sut.QueueItem(
        id=2,
        content_type="videoa",
        content_id="abc",
        title="作品",
        body=None,
        image_url=None,
        page_path="/videoa/abc",
    )
    client = MagicMock()

    with (
        patch.object(sut, "build_supabase", return_value=client),
        patch.object(sut, "fetch_pending", return_value=[item]),
        patch.object(
            sut,
            "post_portal_item",
            return_value=(True, "dry-run", None),
        ),
        patch.object(sut, "mark_posted") as mark_posted,
        patch.object(sut, "mark_error") as mark_error,
    ):
        posted = sut.process_queue(
            limit=1,
            dry_run=True,
            link_placement="parent",
            account="1",
        )

    assert posted == 0
    mark_posted.assert_not_called()
    mark_error.assert_not_called()
