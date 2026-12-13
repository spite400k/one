# 露出拡大プレイブック（2026-12）

目的: 検索の **表示（impressions）** を増やす。クリック・CTR はその次。

根拠: `docs/seo/gsc-*-2026-12-13.md`（本命3本＋ntr / nanpa / futanari / gyaru）。

---

## 原則

1. **ハブ先・詳細後** — `/` `/new` フロア `/actress`（AV）を Valid にしてから作品を増やす  
2. **大量 noindex 解除しない** — 未クロール作品の一括 index 要請もしない  
3. **主KWを測る** — `watchwords.json` にジャンル名を入れて Daily で追う  
4. **ホストと SITE_ID を一致** — Vercel env / `seo.siteUrl` / GSC プロパティを揃える  

---

## Phase A（全稼働サイト共通・今週）

各サイトでこの順:

| # | 作業 | 完了条件 |
|---|------|----------|
| A1 | Vercel `SITE_ID` = JSON の id | トップブランドが一致 |
| A2 | `seo.siteUrl` / `NEXT_PUBLIC_SITE_URL` = 本番オリジン | robots の Sitemap が自ホスト |
| A3 | GSC に URL プレフィックス追加・sitemap 送信 | プロパティに sitemap 成功 |
| A4 | URL 検査: `/` `/new` フロアハブ（AV は `/actress`） | 登録リクエスト可 |
| A5 | 代表作品 or ジャンル1本を URL 検査 | ハブ以外にも Valid の芽 |

対象（ホスト確定済み）:

- `kyonyu-av` / `hitodzuma-av` / `jukujo-av`
- `ntr-av` / `nanpa-videoc` / `gyaru-videoc` / `futanari-comic`

---

## Phase B（監視・測定）

| # | 作業 |
|---|------|
| B1 | Rank Watch `enabled: true`（GSC SA 済みサイト） |
| B2 | Analytics `enabled: true`（`vercelProjectId` があるサイト） |
| B3 | サイト別 `watchwords.json` に主ジャンル KW（`/` `/new` 向け） |

リポジトリ側の種まきは本変更で実施済み（下記サイト）。SA 未設定のサイトは Job が落ちるので、GSC 連携後に enable。

---

## Phase C（表示が出てから）

| 状態 | 施策 |
|------|------|
| 主KWで表示が週次で続く | title / description / H1 を **1サイト1施策** |
| ハブは出るが詳細が出ない | 内部リンク・sitemap の質（薄ページを載せない） |
| 誤フロア URL がクロールされている | 供給停止（jukujo の `/photo` 同型） |

---

## サイト別メモ（2026-12-13 GSC）

| SITE_ID | 表示28d | Valid | 最優先 |
|---------|---------|-------|--------|
| `jukujo-av` | 53 | 39 | watchwords 整備・誤フロア整理。CTR はまだ早い |
| `kyonyu-av` | 2 | 1 | ハブ URL 検査。未登録858は触らない |
| `hitodzuma-av` | 0 | 1 | 同上（未登録275） |
| `ntr-av` | 0 | ~5 | Valid 明細取得＋ハブ検査 |
| `nanpa-videoc` | 2 | 1 | ハブ検査 |
| `futanari-comic` | 23 | 1 | 主KWは出ている→ハブ拡大が効きやすい |
| `gyaru-videoc` | 7 | 1 | ハブ検査 |

---

## やらないこと

- indexingPolicy / 女優 allowlist の一気緩和  
- 未クロール作品数百件の一括インデックス登録  
- 表示0のまま title 量産  
- ホスト未確定サイトへの Rank Watch 強制 ON  
