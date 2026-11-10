"""X (Twitter) API クライアント生成。

認証は次の順で解決する:
1. 単一アカウント向け `X_API_KEY` / `X_API_SECRET` / `X_ACCESS_TOKEN` / `X_ACCESS_TOKEN_SECRET`
2. 複数アカウント向け `API_KEY_{account}` 系（dmm-x-affiliate-bot 互換）
"""

from __future__ import annotations

import logging
import os

import tweepy
from dotenv import load_dotenv

logger = logging.getLogger(__name__)


def _env_secret(name: str) -> str | None:
    """環境変数を読み、前後空白・Windows の CRLF 由来の \\r を除去する。"""
    v = os.getenv(name)
    if v is None:
        return None
    return v.strip().strip("\r")


def _resolve_credentials(account: str) -> tuple[str, str, str, str, str | None]:
    load_dotenv()

    # portal 単一アカウント（優先）
    consumer_key = _env_secret("X_API_KEY")
    consumer_secret = _env_secret("X_API_SECRET")
    access_token = _env_secret("X_ACCESS_TOKEN")
    access_token_secret = _env_secret("X_ACCESS_TOKEN_SECRET")
    bearer_token = _env_secret("X_BEARER_TOKEN")

    if all([consumer_key, consumer_secret, access_token, access_token_secret]):
        return (
            consumer_key,
            consumer_secret,
            access_token,
            access_token_secret,
            bearer_token,
        )

    # dmm-x-affiliate-bot 互換（アカウント番号付き）
    consumer_key = _env_secret(f"API_KEY_{account}") or _env_secret(
        f"CONSUMER_KEY_{account}"
    )
    consumer_secret = _env_secret(f"API_SECRET_KEY_{account}") or _env_secret(
        f"CONSUMER_SECRET_KEY_{account}"
    )
    access_token = _env_secret(f"ACCESS_TOKEN_{account}")
    access_token_secret = _env_secret(f"ACCESS_TOKEN_SECRET_{account}")
    bearer_token = _env_secret(f"BEARER_TOKEN_{account}")

    if not all([consumer_key, consumer_secret, access_token, access_token_secret]):
        raise ValueError(
            f"Twitter認証情報が不足しています (account={account}). "
            "X_API_KEY / X_API_SECRET / X_ACCESS_TOKEN / X_ACCESS_TOKEN_SECRET "
            f"または API_KEY_{account} 系を設定してください。"
        )

    return (
        consumer_key,
        consumer_secret,
        access_token,
        access_token_secret,
        bearer_token,
    )


def get_clients(account: str = "1"):
    """アカウント名に応じて v1.1 / v2 のクライアントを返す。"""
    logger.info("Twitter APIクライアントを取得中: account=%s", account)

    consumer_key, consumer_secret, access_token, access_token_secret, bearer_token = (
        _resolve_credentials(account)
    )

    auth = tweepy.OAuth1UserHandler(
        consumer_key, consumer_secret, access_token, access_token_secret
    )
    api_v1 = tweepy.API(auth)

    client_kw: dict = {
        "consumer_key": consumer_key,
        "consumer_secret": consumer_secret,
        "access_token": access_token,
        "access_token_secret": access_token_secret,
    }
    if bearer_token:
        client_kw["bearer_token"] = bearer_token
    client_v2 = tweepy.Client(**client_kw)
    return api_v1, client_v2
