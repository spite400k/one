# X (Twitter) 自動投稿スクリプト

`dmm-x-affiliate-bot` の `twitter_api` を移植し、`sns_post_queue` の pending を投稿します。

## セットアップ

```bash
cd scripts/sns
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# .env に X API / Supabase の値を入れる
```

## Dry-run

```bash
python post_new_content_to_x.py --dry-run
```

## 本番投稿

```bash
# デフォルト: 親（本文+画像）→ 遅延リプで portal URL
python post_new_content_to_x.py --limit 3

# 親ツイートに URL を載せる
python post_new_content_to_x.py --link-placement parent
```

## テスト

```bash
cd scripts/sns
PYTHONPATH=. pytest tests -q
```

## キュー投入例（Supabase SQL）

```sql
insert into public.sns_post_queue (
  content_type, content_id, title, body, image_url, page_path
) values (
  'actress',
  '1085397',
  '本郷愛さんの出演作品一覧を更新',
  '人気作やプロフィールをまとめてチェックできます。',
  'https://example.com/eyecatch.jpg',
  '/actress/1085397'
);
```

## 移植元

- 元リポ: `spite400k/dmm-x-affiliate-bot`
- 移植モジュール: `twitter_api/{twitter_client,safe_post,text_limits,tweet_service}.py`
- portal 向け変更点:
  - `X_API_KEY` 系の単一アカウント認証を優先
  - `SITE_URL` + `page_path` で portal URL を組み立て
  - `sns_post_queue` を入力ソースに接続
