# Bot制御・SEO・SNS集客 アクションプラン

対象サイト: [fanzaportal.com](https://www.fanzaportal.com)  
スタック: Next.js App Router / Python / Supabase  
更新日: 2026-07-15

---

## 現状診断（要点）

| 観測 | 解釈 |
|------|------|
| CN 57% / SG 35% / JP 3% | 人の閲覧ではなくクローラー・スキャナ比率が高い |
| Desktop 58% / GNU/Linux 38% | サーバー・VM からの機械アクセス典型値 |
| Referrer が yandex.com / so.com | ロシア・中国系インデックス봇 |

**重要:** `robots.txt` だけでは守らない Bot は減らない。  
**方針表明（robots） + 実効ブロック（middleware / WAF） + 日本向け SEO + SNS 流入** を並行する。

既存資産:
- `src/app/robots.ts` … 動的 robots（本PRで海外スパムUA拒否を同期）
- `middleware.ts` … bltl/av ホスト整理 + **UAベース遮断**
- `public/sitemap*.xml` … 静的 sitemap index（運用中）
- 女優 title/description ヘルパー … すでに日本語キーワード最適化済み
- IndexNow バッチ … Bing 向け通知あり

---

## 優先順位（最短パス）

1. **即時（負荷・ノイズ削減）**  
   - スパムUAを `robots.ts` + middleware で拒否（本PRで実装）  
   - Vercel / Cloudflare で Bot Fight / WAF（ダッシュボード設定）  
   - 必要なら `BOT_SOFT_BLOCK_NOISE_COUNTRIES=1` で CN/SG/RU の自動化UAを追加遮断
2. **短期（インデックス品質）**  
   - GSC / Bing Webmaster に sitemap 再送信  
   - 薄い女優ページは `noindex` 継続（既存）  
   - 主要ページの title/h1 に日本語クエリを前方配置（本PRで root meta + 女優 h1 強化）
3. **中期（集客）**  
   - X API 自動投稿（本PRで雛形追加）  
   - 新規作品・女優の「日本語ポスト + 画像 + URL」で即時流入

---

## 1. クローラー制御とメタデータ・サイトマップ

### 1-1. robots.txt（App Router）

配置: **`src/app/robots.ts`**（`public/robots.txt` より優先される）

方針:
- `*` … サイト公開（`/api` `/admin` 等は拒否）
- Yandex / 360Spider / Baidu / Bytespider / Sogou / PetalBot 等 … `Disallow: /`
- Googlebot / Bingbot は拒否リストに入れない

本リポジトリ実装:

```ts
// src/app/robots.ts（要約）
rules: [
  { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/", "/_vercel/", "/_next/"] },
  ...buildSpamCrawlerRobotsRules(), // Yandex / 360 など
],
sitemap: "https://www.fanzaportal.com/sitemap.xml",
// Host は出さない（Google 未対応。正規化は 301 / canonical / GSC）
```

### 1-2. middleware による実効ブロック

`robots.txt` は「お願い」なので、同じリストを UA マッチで 403 する。

```bash
# 任意: ノイズ国からの自動化クライアントも遮断
BOT_SOFT_BLOCK_NOISE_COUNTRIES=1
```

Googlebot 等は allowlist で誤爆しない設計（`src/lib/botControl.ts`）。

### 1-3. 日本向け明示（layout）

実装済み/強化:
- `<html lang="ja">`
- `openGraph.locale: "ja_JP"`
- `alternates.languages["ja-JP"]`
- 日本語の default title / description

### 1-4. 動的 sitemap.ts の実装パターン

現状は `public/sitemap.xml`（index）+ 分割XMLが運用の正である。  
**`src/app/sitemap.ts` を追加すると `/sitemap.xml` が動的側に上書きされる**ため、移行時は静的XML削除か hybrid 化が必須。

ヘルパーは実装済み: `src/lib/seo/buildActressSitemapEntries.ts`

参考実装（移行時に使う例）:

```ts
// src/app/sitemap.ts（導入例・現行運用とは併用注意）
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { buildActressSitemapEntries } from "@/lib/seo/buildActressSitemapEntries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  const { data } = await supabase
    .from("mst_actress")
    .select("actress_id, updated_at")
    .order("actress_id", { ascending: true })
    .limit(40000);

  const actressEntries = buildActressSitemapEntries(data ?? []);

  return [
    {
      url: "https://www.fanzaportal.com/",
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: "https://www.fanzaportal.com/actress",
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...actressEntries,
  ];
}
```

5万URL超える場合は Next.js の `generateSitemaps()` で分割する。

運用推奨（現状維持）:
1. `scripts/generateContentIds.js` → 静的XML更新
2. GSC / Bing に sitemap index を登録
3. IndexNow バッチで Bing へ即時通知（既存）

---

## 2. 日本語キーワードのインページSEO設計

### 原則

| 要素 | 設計 |
|------|------|
| URL | `/actress/1101001` の ID 維持でも可。SEO本体は title/h1/本文 |
| title | `{女優名} 出演動画・作品一覧（N本）…｜FANZA Portal`（既存ヘルパー） |
| h1 | `{女優名} 出演作品一覧（N本）`（本PRで強化） |
| h2 | `出演作品一覧` / FAQ 見出しなどでクエリを自然に |
| description | 女優名・本数・代表作を前方に（既存） |

### URLを日本語寄りにする場合（任意・段階導入）

```text
現行:   /actress/1101001
推奨:   /actress/1101001/mikami-yua   ← slug はローマ字 or 安全な表記
併記:   パンくず・本文は必ず日本語名
```

実装パターン:
1. `generateMetadata` は ID でデータ取得（変わらず）
2. `generateStaticParams` / middleware で slug 不一致時は canonical ID URL へ 301
3. 内部リンクは必ず canonical に揃える

**ポイント:** 日本語をパーセントエンコードしたURLは共有・計測で壊れやすい。キーワードは title/h1 に置き、URLは安定した ASCII を維持するのが安全。

### 見出しの落としかた（例）

```tsx
<h1>{buildActressProfileH1(actress.name, workCount)}</h1>
{/* 三上悠亜 出演作品一覧（42本） */}

<h2>{actress.name}の出演作品一覧</h2>
<h2>{actress.name}についてよくある質問</h2>
```

ブランド名「FANZA」は title 末尾のみ（`.cursor/rules/seo.mdc` 準拠）。

---

## 3. X（Twitter）自動投稿パイプライン

### 構成案

```text
Supabase (新着女優 / フォトブック / 作品)
        │  (cron / Database Webhook / Edge Function)
        ▼
Python スクリプト（scripts/sns/post_new_content_to_x.py）
        │  1. 未投稿レコード取得
        │  2. 日本語ポスト文生成
        │  3. アイキャッチ画像アップロード（media/upload）
        │  4. tweets 投稿（X API v2）
        │  5. posted_at を更新（二重投稿防止）
        ▼
X タイムライン → サイトへ流入（OGP: summary_large_image）
```

### 前提

- X Developer Portal で Project / App 作成
- OAuth 1.0a の User context（投稿にはユーザートークンが必要）
- 環境変数:
  - `X_API_KEY` / `X_API_SECRET`
  - `X_ACCESS_TOKEN` / `X_ACCESS_TOKEN_SECRET`
  - `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`
  - `SITE_URL=https://www.fanzaportal.com`

### 実装（dmm-x-affiliate-bot 移植）

`scripts/sns/` 配下:

| パス | 内容 |
|------|------|
| `twitter_api/` | tweepy クライアント・安全投稿・加重文字数・親/リプ組み立て |
| `post_new_content_to_x.py` | `sns_post_queue` → X 投稿エントリ |
| `tests/` | 文字数・親リプ・キュー処理のユニットテスト |

デフォルトは **親ツイート（本文＋画像）→ 遅延リプで portal URL**（`X_LINK_PLACEMENT=reply`）。

OGP 側は既存の `generateMetadata` / `twitter: summary_large_image` が効くので、ポストに載せる URL は正規ページ（`/actress/{id}` や `/videoa/{content_id}`）にする。

アダルト広告ポリシーに抵触しない文言・画像選別を運用ルール化する。

---

## 4. インフラ側のおすすめ設定（コード外）

1. **Cloudflare**（使う場合）  
   - Bot Fight Mode / Super Bot Fight Mode  
   - WAF: Yandex / 360 / Baidu UA カスタムルール  
   - 国制限は「Challenge」から開始（JP以外を即 Block は正規ユーザー誤爆リスク）
2. **Vercel Firewall / Bot Protection**  
   - 同様に UA・ASN ルール
3. **アナリティクス**  
   - GA4 で Bot フィルタ有効化  
   - 人のトラフィック（JP / mobile）を別ビューで監視
4. **Search Console**  
   - サイトマップ再送信  
   - 国際化ターゲティング（旧ツールがあれば日本）  
   - 主要女優・作品URLの「インデックス登録リクエスト」

---

## 5. チェックリスト

- [ ] 本番 `/robots.txt` に Yandex / 360 等の Disallow が出ている
- [ ] `YandexBot` UA でページが 403 になる
- [ ] `Googlebot` UA で 200 になる
- [ ] GSC カバレッジが「登録済み」減少していないか週次確認
- [ ] 新規コンテンツ投稿時に X へ自動ポストされる
- [ ] GA の JP 比率が上昇し、yandex/so.com 参照が低下する

---

## 本PRで入ったコード

| ファイル | 内容 |
|----------|------|
| `src/lib/botControl.ts` | スパムUA判定・robotsルール生成 |
| `src/app/robots.ts` | 海外クローラー Disallow 同期 |
| `middleware.ts` | UA実効ブロック + 任意のノイズ国ソフトブロック |
| `src/app/layout.tsx` | ja_JP メタ強化 |
| `src/lib/seo/buildActressProfileH1.ts` | 日本語キーワード入り h1 |
| `src/lib/seo/buildActressSitemapEntries.ts` | 動的sitemap用ヘルパー |
| `scripts/sns/*` | X API 自動投稿雛形 |
