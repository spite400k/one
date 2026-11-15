# ジャンル別 公開チェック星取表

更新日: 2026-11-15  
凡例: `●` 済 / `△` 要修正・一部 / `○` 未 / `？` 未確認（手動） / `－` 対象外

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

| SITE_ID | 本番 URL（観測） | Vercel | SITE_URL env | seo.siteUrl | GSC追加 | GSC sitemap | Bing | 専用ロゴ/OG | 備考 |
|---------|------------------|:------:|:------------:|:-----------:|:------:|:-----------:|:----:|:-----------:|------|
| `kyonyu-av` | https://kyonyu.vercel.app | ● | ● | ● | ？ | ？ | ？ | ● | JSON / robots 一致。**Rank Watch 対象** |
| `hitodzuma-av` | https://hitoduma.vercel.app | ● | ● | ● | ？ | ？ | ？ | ● | サブドメインは `hitoduma`（z なし）。**Rank Watch 対象** |
| `jukujo-av` | https://jukujo.vercel.app | ● | ● | ● | ？ | ？ | ？ | ● | `seo.siteUrl` 追加済。**Rank Watch 対象** |
| `nakadashi-av` | （不明）`nakadashi.vercel.app` は 402 | △ | ○ | ○ | ？ | ？ | ？ | ● | プロジェクト／課金／ドメイン要確認 |
| `ntr-av` | https://netori.vercel.app | ● | ● | ● | ？ | ？ | ？ | ● | `seo.siteUrl` 追加済。`ntr.vercel.app` は別物。**Rank Watch 対象** |
| `bishojo-av` | （未特定） | ○ | ○ | ○ | ？ | ？ | ？ | ○ | `chikubi-av` から置換。本番ホスト未確認 |

## videoc（素人）

| SITE_ID | 本番 URL（観測） | Vercel | SITE_URL env | seo.siteUrl | GSC追加 | GSC sitemap | Bing | 専用ロゴ/OG | 備考 |
|---------|------------------|:------:|:------------:|:-----------:|:------:|:-----------:|:----:|:-----------:|------|
| `gyaru-videoc` | （未特定）`gyaru.vercel.app` は別アプリ | ○ | ○ | △ | ？ | ？ | ？ | ● | JSON は `gyaru-videoc.vercel.app`。本番デプロイ URL 要確認 |
| `menseste-videoc` | https://nanpa.vercel.app （中身はメンズエステ） | ● | ● | ● | ？ | ？ | ？ | ○ | ホスト名と SITE_ID 不一致（`nanpa`）。JSON `siteUrl` は実 URL に修正済。**Rank Watch 対象** |
| `hametori-videoc` | （未特定） | ○ | ○ | △ | ？ | ？ | ？ | ○ | JSON のみ `*-videoc.vercel.app` |
| `nanpa-videoc` | （未特定）`nanpa.vercel.app` は menseste | ○ | ○ | △ | ？ | ？ | ？ | ○ | 別ホストでデプロイが必要 |
| `massage-videoc` | （未特定）`massage.vercel.app` は別アプリ | ○ | ○ | △ | ？ | ？ | ？ | ○ | |
| `pocchari-videoc` | （未特定） | ○ | ○ | △ | ？ | ？ | ？ | ○ | |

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

対象は [`data/seo/rank-watch-sites.json`](../data/seo/rank-watch-sites.json) の `enabled` サイト（現状: kyonyu / hitodzuma / jukujo / ntr / menseste）。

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
- 独自ドメイン時は [cloudflare-setup.md](./cloudflare-setup.md) を参照

---

## 優先アクション（この表から）

1. **Rank Watch 5サイト**: GSC URL プレフィックス追加 → SA ユーザー追加 → sitemap（`？` を `●` に）
2. **`nakadashi-av` / `bishojo-av`**: 本番ホストの特定 or 再デプロイ
3. **videoc 残り**: ジャンル専用 Vercel プロジェクトを立て、`NEXT_PUBLIC_SITE_URL` + JSON を揃える
4. **その他サイト**: GSC プロパティ追加 → sitemap 送信後、必要なら `rank-watch-sites.json` に追加

状態が分かったら、このファイルの記号を更新する。
