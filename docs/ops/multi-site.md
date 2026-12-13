# ジャンル特化サイトの量産手順

このリポジトリは **1コードベース × `sites/<id>.json` × デプロイごとの `SITE_ID`** でジャンル特化サイトを量産します。

> **2026-11 運用:** 全力は本命3本（`kyonyu-av` / `hitodzuma-av` / `jukujo-av`）のみ。  
> 新規追加・videoc/comic/doujin 拡充デプロイは凍結（定義追加は可）。詳細 → [focus-sites-2026-11.md](./focus-sites-2026-11.md)

## FANZA 検索キーワード上位サイト（動画）

いずれもフロア `digital` / `videoa`、`lockGenreFilter: true`。

| 順位 | キーワード | SITE_ID | 設定 |
|------|------------|---------|------|
| 1 | 熟女 | `jukujo-av` | [`sites/jukujo-av.json`](../../sites/jukujo-av.json) |
| 2 | 人妻・主婦 | `hitodzuma-av` | [`sites/hitodzuma-av.json`](../../sites/hitodzuma-av.json) |
| 3 | 中出し | `nakadashi-av` | [`sites/nakadashi-av.json`](../../sites/nakadashi-av.json) |
| 4 | 巨乳 | `kyonyu-av` | [`sites/kyonyu-av.json`](../../sites/kyonyu-av.json) |
| 5 | 寝取り・寝取られ・NTR | `ntr-av` | [`sites/ntr-av.json`](../../sites/ntr-av.json) |
| 6 | 美少女 | `bishojo-av` | [`sites/bishojo-av.json`](../../sites/bishojo-av.json) |

## videoc 試作サイト

| キーワード | SITE_ID | フロア | 設定 |
|------------|---------|--------|------|
| ギャル | `gyaru-videoc` | `videoc` | [`sites/gyaru-videoc.json`](../../sites/gyaru-videoc.json) |
| エステ | `menseste-videoc` | `videoc` | [`sites/menseste-videoc.json`](../../sites/menseste-videoc.json) |
| ハメ撮り | `hametori-videoc` | `videoc` | [`sites/hametori-videoc.json`](../../sites/hametori-videoc.json) |
| ナンパ | `nanpa-videoc` | `videoc` | [`sites/nanpa-videoc.json`](../../sites/nanpa-videoc.json) |
| マッサージ・リフレ | `massage-videoc` | `videoc` | [`sites/massage-videoc.json`](../../sites/massage-videoc.json) |
| ぽっちゃり | `pocchari-videoc` | `videoc` | [`sites/pocchari-videoc.json`](../../sites/pocchari-videoc.json) |

## comic 特化サイト

`ebook_comic` + `showActressHub: false` + sidebar は `makers` / `series`。

| キーワード | SITE_ID | 設定 |
|------------|---------|------|
| ふたなり | `futanari-comic` | [`sites/futanari-comic.json`](../../sites/futanari-comic.json) |
| 寝取り・寝取られ・NTR | `ntr-comic` | [`sites/ntr-comic.json`](../../sites/ntr-comic.json) |
| ギャル | `gyaru-comic` | [`sites/gyaru-comic.json`](../../sites/gyaru-comic.json) |
| 女体化 | `nyotaika-comic` | [`sites/nyotaika-comic.json`](../../sites/nyotaika-comic.json) |
| 羞恥 | `shyuchi-comic` | [`sites/shyuchi-comic.json`](../../sites/shyuchi-comic.json) |
| 拘束 | `kosoku-comic` | [`sites/kosoku-comic.json`](../../sites/kosoku-comic.json) |
| 触手 | `shokushu-comic` | [`sites/shokushu-comic.json`](../../sites/shokushu-comic.json) |

## doujin 特化サイト

`doujin_digital_doujin` + `showActressHub: false` + sidebar は `makers` / `series`。  
FANZA 同人検索ランキング（2026-11）1位のキーワードから追加。

| キーワード | SITE_ID | 設定 |
|------------|---------|------|
| ホロライブ | `hololive-doujin` | [`sites/hololive-doujin.json`](../../sites/hololive-doujin.json) |

## 新しいサイトを追加する

1. `sites/kyonyu-av.json` をコピーして `sites/<id>.json` を作る
2. 少なくとも次を変更する
   - `id`
   - `brand.name` / `shortName` / `titleSuffix` / `description`
   - `theme.primary` / `primaryHover` / `accent`（`#RRGGBB`。CTA・選択色・リンク）
   - `theme.background` / `surface`（`#RRGGBB`。ページ背景・ヘッダー等の面）
   - `filters.defaultGenreNames`（例: `["人妻・主婦"]`）
   - 必要なら `dmm.gridType` / `service` / `floor`
3. `src/lib/siteConfig.ts` の `SITE_REGISTRY` に JSON を import して登録する
4. Vercel（など）で同リポジトリを新規プロジェクトとしてデプロイし、環境変数を設定する（進捗は [genre-launch-checklist.md](./genre-launch-checklist.md)）

```
SITE_ID=<id>
NEXT_PUBLIC_SITE_ID=<id>
NEXT_PUBLIC_SITE_URL=https://www.example.com
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
DMM_AFFILIATE_ID=...
```

#### Push 時の自動デプロイ（代表のみ）

同リポジトリに複数プロジェクトがあるため、**push ではフロア代表だけ**ビルドし、他は手動にする。

| フロア | 代表プロジェクト | env |
|--------|------------------|-----|
| videoa | `one-kyonyu` | `AUTO_DEPLOY_ON_PUSH=1` |
| videoc | `one-videoc-gyaru` | `AUTO_DEPLOY_ON_PUSH=1` |
| comic | `one-futanari`（`futanari-comic`） | `AUTO_DEPLOY_ON_PUSH=1` |

1. **全プロジェクト** Settings → Git → Ignored Build Step → **Custom**  
   `bash scripts/vercel-ignore-build.sh`
2. **代表だけ** 上記 env を Production に追加（他プロジェクトには付けない）
3. 非代表の手動デプロイ: Deployments → Redeploy → **Use project's Ignore Build Step を外す**  
   （Create Deployment だと Ignore が効いてスキップされる）

`NEXT_PUBLIC_SITE_URL` 未設定時は `sites/<id>.json` の `seo.siteUrl` を使う（sitemap / robots / canonical）。  
Vercel に旧 `https://www.fanzaportal.com` が残っているとそちらが優先されるので、デプロイごとに正しいオリジンへ更新する。

5. ブランド画像は `public/img/<SITE_ID>/` に置き、`sites/<id>.json` の `brand` を更新する  
   - `logoPath` / `ogImagePath` / `faviconPath` / `iconPath` / `placeholderPath` / `placeholderSmallPath`  
   - 例: `kyonyu-av` → `public/img/kyonyu-av/logo-240.webp` など  
   - **ヘッダーロゴ / OGP / プレースホルダ**: 専用ファイルが無いサイトは汎用画像を使う  
     - ロゴ: `/img/shared/logo-240.webp`（専用: `public/img/<SITE_ID>/logo-240.webp`）  
     - OG: `/img/shared/og-1200x630.webp`（専用: `public/img/<SITE_ID>/og-1200x630.webp`）  
     - プレースホルダ: `/img/shared/placeholder-240.webp` / `placeholder-120.webp`（専用も同名）  
     - 専用を追加・削除したら `npm run sync:brand-logos` を実行する

## 動作の要点

- 一覧・API はサーバー側で `defaultGenreNames` を常に `overlaps(genres, …)` にマージする（クライアントから外せない）
- `features.floors` に無いフロアの API リクエストは 403
- `homeIsListing: true` のときホーム `/` が固定ジャンル一覧になる
- sitemap / `generate:content` も同じ `SITE_ID` と固定ジャンルで絞り込む
  - 作品 URL は `defaultGenreNames` で overlaps 絞り込み
  - ジャンル詳細はサイトの固定ジャンルのみ掲載し、ファイル名も `sitemap-genre-<SITE_ID>.xml` に分ける
  - 無効フロアの旧 `sitemap-*.xml` は生成時に削除する
- `theme` は `<html>` の CSS 変数（`--site-primary` / `--site-bg` 等）に載り、Tailwind の `bg-site-primary` / `bg-site-bg` / `text-site-accent` などで参照する

## ローカル起動

```powershell
copy .env.example .env
# SITE_ID / NEXT_PUBLIC_SITE_ID を切り替えたいサイト ID にする
# Supabase / DMM の値をベースサイトと同じく設定
npm install
npm run dev
```

`http://localhost:3000/` で固定ジャンル一覧が出ることを確認する。
