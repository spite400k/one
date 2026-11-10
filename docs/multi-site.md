# ジャンル特化サイトの量産手順

このリポジトリは **1コードベース × `sites/<id>.json` × デプロイごとの `SITE_ID`** でジャンル特化サイトを量産します。

## 第1サイト（巨乳AV）

- 設定: [`sites/kyonyu-av.json`](../sites/kyonyu-av.json)
- フロア: `digital` / `videoa`
- 固定ジャンル: `巨乳`（`lockGenreFilter: true`）

## 新しいサイトを追加する

1. `sites/kyonyu-av.json` をコピーして `sites/<id>.json` を作る
2. 少なくとも次を変更する
   - `id`
   - `brand.name` / `shortName` / `titleSuffix` / `description`
   - `filters.defaultGenreNames`（例: `["人妻"]`）
   - 必要なら `dmm.gridType` / `service` / `floor`
3. `src/lib/siteConfig.ts` の `SITE_REGISTRY` に JSON を import して登録する
4. Vercel（など）で同リポジトリを新規プロジェクトとしてデプロイし、環境変数を設定する

```
SITE_ID=<id>
NEXT_PUBLIC_SITE_ID=<id>
NEXT_PUBLIC_SITE_URL=https://www.example.com
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
DMM_AFFILIATE_ID=...
```

5. ロゴを差し替える場合は `public/img/` に画像を置き、`brand.logoPath` / `ogImagePath` を更新する

## 動作の要点

- 一覧・API はサーバー側で `defaultGenreNames` を常に `overlaps(genres, …)` にマージする（クライアントから外せない）
- `features.floors` に無いフロアの API リクエストは 403
- `homeIsListing: true` のときホーム `/` が固定ジャンル一覧になる
- sitemap / `generate:content` も同じ `SITE_ID` と固定ジャンルで絞り込む

## ローカル起動

```powershell
copy .env.example .env
# Supabase / DMM の値をベースサイトと同じく設定
npm install
npm run dev
```

`http://localhost:3000/` で巨乳固定の一覧が出ることを確認する。
