# ジャンル別 公開チェック星取表

更新日: 2026-12-19（Phase A 完了を反映）  
凡例: `●` 済 / `△` 要修正・一部 / `○` 未 / `？` 未確認（手動） / `－` 対象外 / **未着手** = ホスト確定後に着手（露出・デプロイ対象外）

**優先方針:** 本命3本を最優先。ホスト確定サイトは並行で露出拡大。→ [focus-sites-2026-11.md](./focus-sites-2026-11.md) / [exposure-playbook-2026-12.md](./exposure-playbook-2026-12.md)

確認手段のメモ:

| 項目 | 見方 |
|------|------|
| Vercel デプロイ | 本番オリジンがジャンル特化ポータルとして 200 で応答するか |
| `NEXT_PUBLIC_SITE_URL` | `/robots.txt` の `Sitemap:` が **そのオリジン自身** を指すか（旧 `fanzaportal.com` 禁止） |
| `seo.siteUrl` | `sites/<id>.json` が本番オリジンと一致するか |
| GSC 追加 | Search Console に URL プレフィックス（またはドメイン）プロパティがあるか |
| GSC sitemap | 上記プロパティへ `sitemap.xml` を送信済みか |
| Bing | Bing Webmaster Tools にサイト追加済みか（任意だが推奨） |
| ブランド画像 | `public/img/<id>/logo-240.webp` + `og-1200x630.webp` が専用か（無いと `/img/shared/`） |

量産手順の詳細: [multi-site.md](./multi-site.md)

---

## videoa（AV）

凍結は 2026-12-13 に解除済み。`nakadashi-av` / `bishojo-av` はホスト未確定のため未着手。

| SITE_ID | 本番 URL（観測） | Vercel | SITE_URL env | seo.siteUrl | GSC追加 | GSC sitemap | Bing | 専用ロゴ/OG | 備考 |
|---------|------------------|:------:|:------------:|:-----------:|:------:|:-----------:|:----:|:-----------:|------|
| `kyonyu-av` | https://kyonyu.vercel.app | ● | ● | ● | ● | ● | ？ | ● | **本命①** Rank Watch ON。GSC＋sitemap・Phase A 済（2026-11-18 / 2026-12-19） |
| `hitodzuma-av` | https://hitoduma.vercel.app | ● | ● | ● | ● | ● | ？ | ● | **本命②** ホスト `hitoduma`。GSC＋sitemap・Phase A 済 |
| `jukujo-av` | https://jukujo.vercel.app | ● | ● | ● | ● | ● | ？ | ● | **本命③** GSC＋sitemap・Phase A 済 |
| `nakadashi-av` | （不明）`nakadashi.vercel.app` は 402 | △ | ○ | ○ | － | － | － | ● | **未着手** ホスト未確定。本命達成まで新規対応しない |
| `ntr-av` | https://netori.vercel.app | ● | ● | ● | ● | ● | ？ | ● | **露出対象** Rank Watch ON。GSC＋sitemap・Phase A 済。複製候補1番手 |
| `bishojo-av` | （未特定） | ○ | ○ | ○ | － | － | － | ○ | **未着手** ホスト未確定 |

## videoc（素人）— 凍結解除（露出対象: gyaru / nanpa のみ）

| SITE_ID | 本番 URL（観測） | Vercel | SITE_URL env | seo.siteUrl | GSC追加 | GSC sitemap | Bing | 専用ロゴ/OG | 備考 |
|---------|------------------|:------:|:------------:|:-----------:|:------:|:-----------:|:----:|:-----------:|------|
| `gyaru-videoc` | https://gyaru-gyaru.vercel.app | ● | ● | ● | ● | ● | ？ | ● | **露出対象** ギャル videoc。Rank Watch ON。Phase A 済 |
| `menseste-videoc` | （未特定）旧 `nanpa.vercel.app` はナンパへ移管 | ○ | ○ | △ | － | － | － | ○ | **未着手** ホスト未確定。`seo.siteUrl` は `menseste-videoc.vercel.app` |
| `hametori-videoc` | （未特定） | ○ | ○ | △ | － | － | － | ○ | **未着手** ホスト未確定 |
| `nanpa-videoc` | https://nanpa.vercel.app | ● | ● | ● | ● | ● | ？ | ○ | **露出対象** ナンパ videoc。Rank Watch ON。Phase A 済 |
| `massage-videoc` | （未特定）`massage.vercel.app` は別アプリ | ○ | ○ | △ | － | － | － | ○ | **未着手** ホスト未確定 |
| `pocchari-videoc` | （未特定） | ○ | ○ | △ | － | － | － | ○ | **未着手** ホスト未確定 |

## comic（コミック）

| SITE_ID | 本番 URL（観測） | Vercel | SITE_URL env | seo.siteUrl | GSC追加 | GSC sitemap | Bing | 専用ロゴ/OG | 備考 |
|---------|------------------|:------:|:------------:|:-----------:|:------:|:-----------:|:----:|:-----------:|------|
| `futanari-comic` | https://futanari.vercel.app | ● | ？ | ● | ● | ● | ？ | ● | **露出対象** Rank Watch ON。Phase A 済。JSON `seo.siteUrl` は実ホストに一致 |
| `ntr-comic` / `gyaru-comic` / `nyotaika-comic` / `shyuchi-comic` / `kosoku-comic` / `shokushu-comic` | （未特定） | ○ | ○ | △ | － | － | － | ○ | **未着手** ホスト未確定 |

## doujin（同人）

| SITE_ID | 本番 URL（観測） | Vercel | SITE_URL env | seo.siteUrl | GSC追加 | GSC sitemap | Bing | 専用ロゴ/OG | 備考 |
|---------|------------------|:------:|:------------:|:-----------:|:------:|:-----------:|:----:|:-----------:|------|
| `hololive-doujin` | （未デプロイ） | ○ | ○ | △ | － | － | － | ○ | **未着手** 2026-11 同人検索1位で定義のみ |

---

## 項目の定義（実施内容）

### 1. Vercel デプロイ

- 同リポジトリから **サイトごとに別プロジェクト**
- 必須 env: `SITE_ID` / `NEXT_PUBLIC_SITE_ID`（同一値）/ Supabase / DMM など（`.env.example` 参照）

### 2. `NEXT_PUBLIC_SITE_URL` 修正

- 値は本番の正規オリジン（末尾スラッシュなし）
- **Config**（Secret ではない）
- 旧 `https://www.fanzaportal.com` が残っていると sitemap / canonical が壊れる
- 変更後は Redeploy

### 3. `seo.siteUrl`（JSON）

- `sites/<id>.json` の `seo.siteUrl` を本番オリジンに合わせる
- env 未設定時のフォールバック。env と JSON は揃えるのが安全

### 4. GSC 追加

- URL プレフィックスで本番オリジンを登録
- 検証トークンは量産サイト共通（`seo.googleSiteVerification` / meta タグ済み）
- 所有権確認後、代表 URL でライブテスト

### 5. GSC sitemap 送信

- `https://<origin>/sitemap.xml` を送信
- インデックス状況を数日後に確認

### 5b. SEO Rank Watch Daily（測定）

対象は [`data/seo/rank-watch-sites.json`](../../data/seo/rank-watch-sites.json) の `enabled` サイト（2026-12-19 時点で 7 サイト: kyonyu / hitodzuma / jukujo / ntr-av / nanpa-videoc / gyaru-videoc / futanari-comic）。

各サイトで Workflow 前に:

1. GSC に **URL プレフィックス**（例: `https://kyonyu.vercel.app/`）を追加
2. 共通 meta 検証トークンで所有権確認
3. GitHub Secret `GSC_SERVICE_ACCOUNT_JSON` のサービスアカウント（`client_email`）をプロパティユーザーに追加
4. sitemap 送信（上記 5）

データは `data/seo/sites/<SITE_ID>/` に保存。1サイト失敗しても他は続行する。

### 6. Bing Webmaster（任意）

- サイト追加 + sitemap
- 必要なら `NEXT_PUBLIC_BING_SITE_VERIFICATION`

### 7. ブランド専用画像（推奨）

- `public/img/<SITE_ID>/logo-240.webp` / `og-1200x630.webp`
- 追加後 `npm run sync:brand-logos`

### 8. カスタムドメイン + Cloudflare（任意・後段）

- `*.vercel.app` のままなら必須ではない
- 独自ドメイン時は [`cloudflare/README.md`](../../cloudflare/README.md) を参照

---

## 優先アクション（この表から）

1. ~~本命3本の GSC / sitemap~~ → **済（2026-11-18）**
2. ~~露出プレイブック Phase A（ハブ URL 検査）~~ → **済（本命3本・監視4サイト / 2026-12-19 確認）**
3. **次:** Phase B（Rank Watch 7 サイト稼働の確認・主 KW 登録）→ Phase C（表示が出たサイトから title / description / H1 を 1 施策ずつ） → [exposure-playbook-2026-12.md](./exposure-playbook-2026-12.md)
4. **週次:** 表示・CTR・アフィリクリック（本命優先、他も監視）
5. ホスト未確定サイトはデプロイ整合 → GSC → Rank Watch ON
6. Bing は任意。独自ドメイン化は点火後

状態が分かったら、このファイルの記号を更新する。
