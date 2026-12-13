# Cloudflare 導入ガイド（海外 Bot 遮断）

対象: [fanzaportal.com](https://www.fanzaportal.com)（Vercel 上の Next.js）  
更新日: 2026-08-19

## 目的

Cloudflare を Vercel の前段（リバースプロキシ）に置き、**エッジで海外スパム Bot を遮断**する。  
アプリ到達前に弾くことで Vercel の関数実行・帯域コストを削減する。

既存の middleware / robots.ts による Bot 制御と **二重防御** になる。

---

## アーキテクチャ

```text
ユーザー/Bot → Cloudflare (WAF / Bot Fight) → Vercel (Next.js middleware) → Supabase 等
```

Cloudflare 通過後、`CF-IPCountry` / `CF-Connecting-IP` / `CF-Ray` ヘッダーが Vercel に渡る。  
`src/lib/geoCountry.ts` は `cf-ipcountry` を優先して国コードを解決する。

---

## 1. Cloudflare にドメインを追加

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Add a site** → `fanzaportal.com`
2. Free プランで開始可能（Bot Fight Mode + カスタム WAF ルール数本）
3. 表示された **ネームサーバー** をドメインレジストラ側に設定
4. DNS が Active になるまで待つ（数時間〜48h）

---

## 2. DNS 設定（Vercel 連携）

Vercel プロジェクトに `fanzaportal.com` / `www.fanzaportal.com` が登録済みであること。

| タイプ | 名前 | コンテンツ | プロキシ |
|--------|------|-----------|----------|
| CNAME | `www` | `cname.vercel-dns.com` | プロキシ ON（オレンジ雲） |
| CNAME | `@`（apex） | `cname.vercel-dns.com` | プロキシ ON |

> apex の CNAME は Cloudflare の CNAME Flattening で動作する。  
> アプリ側（middleware）で apex → www へ **301**、bltl/av は **410 Gone**（`robots.txt` のみ Disallow）。  
> Vercel の Primary Domain は `www.fanzaportal.com` にする。  
> `bltl` / `av` サブドメインは DNS 削除が最終形（それまでアプリが 410）。

### 2.1 Single Redirect（apex → www）※推奨

Googlebot が apex に来たとき、**Vercel に届く前**にエッジで 301 する。  
クロール統計の「301 約32% / apex 約31%」を削るための設定。

詳細値: [`cloudflare/redirect-rules.json`](../../cloudflare/redirect-rules.json)

1. Cloudflare Dashboard → ゾーン **fanzaportal.com**
2. **Rules** → **Redirect Rules** → **Create rule** → **Redirect Rule**
3. 次を入力して **Deploy**

| 項目 | 値 |
|------|-----|
| Rule name | `Apex to www (301)` |
| When | Custom filter expression |
| Expression | `http.host eq "fanzaportal.com"` |
| Then | Dynamic URL redirect |
| Target expression | `concat("https://www.fanzaportal.com", http.request.uri.path)` |
| Status code | **301** |
| Preserve query string | **ON** |

確認:

```bash
curl -sI https://fanzaportal.com/videoa | rg -i 'HTTP|location|cf-ray'
# → 301 + Location: https://www.fanzaportal.com/videoa + cf-ray あり

curl -sI https://www.fanzaportal.com/videoa | rg -i 'HTTP|location'
# → 200（リダイレクトしない）
```

> DNS の `@` / `www` はどちらも **プロキシ ON（オレンジ雲）** のまま。グレー雲だと Redirect Rule が効かない。  
> アプリ middleware の apex→www はバックアップとして残す（CF 未経由の直アクセス用）。

---

## 3. SSL/TLS

Cloudflare → **SSL/TLS** → **Overview**:

- 暗号化モード: **Full (strict)** を選択
- Vercel が Let's Encrypt 証明書を自動発行していることを確認

---

## 4. Bot 対策（ダッシュボード）

### 4-1. Bot Fight Mode

**Security** → **Bots** → **Bot Fight Mode**: **ON**

無料プランで利用可能。明らかな Bot を JS チャレンジで弾く。

### 4-2. カスタム WAF ルール

**Security** → **WAF** → **Custom rules** → **Create rule**

リポジトリで生成した式を貼り付ける:

```bash
npm run generate:cloudflare-waf
# → cloudflare/waf-expressions.json を参照
```

| ルール名 | アクション | 内容 |
|----------|-----------|------|
| Block non-Japan visitors | **Block** | JP 以外を拒否。`cf.client.bot` と `lower(http.user_agent)` で Googlebot / **Google-InspectionTool** / Bingbot 等を除外。**最初に追加** |
| Block overseas spam crawlers | **Block** | Yandex / 360 / Baidu / Bytespider 等 |
| Challenge noise-country automated clients | **Managed Challenge** | CN/SG/RU/HK からの bot/spider/curl 等 |

> 「Block non-Japan visitors」が未設定だと、Cloudflare → Vercel 経路で `x-vercel-ip-country` が PoP 国（多くは JP）になり、CN/US がアプリ側ゲートをすり抜ける。  
> アプリ middleware / `vercel.json` は `cf-ipcountry` を優先して同じ条件で拒否する（二重防御）。  
> **注意 (CF):** `contains` は大文字小文字を区別する。生成式は `lower(http.user_agent)` を使う。ダッシュボードへ貼り直すこと。  
> **注意 (Vercel):** `vercel.json` の UA 許可は **`{ "re": "(?i)Googlebot|..." }` 必須**。文字列だけの指定だとトークン完全一致になり、実 `Mozilla/...Google-InspectionTool/...` が非 JP deny（GSC ライブテスト 403）になる。  
> **Bot Fight Mode:** WAF Skip では回避できない。GSC 検査がまだ落ちる場合は Events を確認し、AS15169 Allow か BFM OFF。  
> 詳細な切り分け手順: [`docs/seo/gsc-403-googlebot-checklist.md`](../seo/gsc-403-googlebot-checklist.md)  
> 注意: 非 Google IP から `Googlebot` UA を付けた curl が 403/`cf-mitigated: challenge` でも、それだけでは誤爆確定ではない（検証 Bot 扱いにならない）。

### 4-3. キャッシュ（任意）

**Caching** → **Cache Rules**:

- `/_next/static/*` … Cache Everything, Edge TTL 1 year
- HTML（`/` 等）… Bypass cache（Next.js の動的配信を維持）

`next.config.ts` の Cache-Control と併用。

---

## 5. Vercel 環境変数

Vercel プロジェクト → **Settings** → **Environment Variables**:

| 変数 | 値 | 説明 |
|------|-----|------|
| `BEHIND_CLOUDFLARE` | `1` | Cloudflare 経由のみ許可（直アクセス拒否） |
| `BOT_SOFT_BLOCK_NOISE_COUNTRIES` | `1` | middleware で CN/SG/RU 等の自動化 UA を 403 |

`BEHIND_CLOUDFLARE=1` 有効時、本番の正規ドメインへ **CF-Ray なし** でアクセスすると 403 になる（WAF バイパス防止）。  
`robots.txt` / `sitemap*` は検索エンジン取得のため除外。

Preview デプロイ（`*.vercel.app`）には適用されない。

---

## 6. Cloudflare バイパス防止（推奨）

Cloudflare を導入しても、Vercel のオリジン URL（`*.vercel.app`）が知られると WAF を迂回できる。

対策（いずれか）:

1. **Vercel Firewall**（Pro 以上）で Cloudflare IP レンジのみ許可  
   - [Cloudflare IP ranges](https://www.cloudflare.com/ips/)
2. **Cloudflare Authenticated Origin Pulls** で Vercel 側 TLS クライアント認証
3. 本リポジトリの `BEHIND_CLOUDFLARE=1`（`CF-Ray` 必須）— 最低限のコード側防御

---

## 7. 動作確認チェックリスト

Cloudflare 経由（本番 URL）で確認:

```bash
# スパム Bot → 403 または Cloudflare Block
curl -I -A "Mozilla/5.0 (compatible; YandexBot/3.0)" https://www.fanzaportal.com/

# 主要検索 Bot → 理想は 200。Bot Fight Mode 有効時は非 Google IP だと challenge(403) になりうる
curl -sS -D - -o /dev/null -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://www.fanzaportal.com/ | tr -d '\r' | grep -Ei 'HTTP/|cf-mitigated|server:|x-vercel-id'

# 通常ブラウザ（日本以外の実行環境では Block/Challenge になりうる）
curl -I -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0" https://www.fanzaportal.com/
```

確定確認は **GSC URL 検査のライブテスト** と Cloudflare **Security → Events**（AS15169）。  
手順: [`docs/seo/gsc-403-googlebot-checklist.md`](../seo/gsc-403-googlebot-checklist.md)


GSC（Google Search Console）でカバレッジ急減がないか **導入後 1 週間** 監視する。

---

## 8. コードとの対応

| レイヤ | ファイル | 役割 |
|--------|----------|------|
| Cloudflare WAF | `cloudflare/waf-expressions.json` | エッジ遮断（生成物） |
| middleware | `middleware.ts` | UA 403 + ノイズ国ソフトブロック + CF 直アクセス拒否 |
| robots | `src/app/robots.ts` | 方針表明（Disallow） |
| 共通ロジック | `src/lib/botControl.ts` | UA リストの単一ソース |

WAF 式を更新したら `npm run generate:cloudflare-waf` を再実行し、Cloudflare ダッシュボードにも反映する。

---

## 参考

- [Cloudflare + Vercel](https://vercel.com/docs/integrations/external-platforms/cloudflare)
- [Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/)
- 既存プラン: [docs/seo/bot-seo-sns-action-plan.md](../seo/bot-seo-sns-action-plan.md)
