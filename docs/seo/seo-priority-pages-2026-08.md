# SEO優先改善ページ（2026-08 → 2026-09 更新）

GSCデータをもとに、表示がある／CTRが低い URL を優先対象として整理。
メタ文言はヘルパー一括（本ドキュメントは監視リスト＋テンプレ方針）。

## 優先修正URL（20件）

| # | URL | 種別 | 備考（2026-09 監査） |
|---|-----|------|---------------------|
| 1 | `/videoa` | フロア | メタ概ね OK |
| 2 | `/actress/1080873` | 女優・凪ひかる | CTR 向けサンプル訴求あり |
| 3 | `/actress/1087701` | 女優・兒玉七海 | 同上 |
| 4 | `/comic` | フロア | メタ概ね OK |
| 5 | `/digital_doujin/genre/3036` | ジャンル・**女装・男の娘** | ※旧メモ「制服とスーツ」は誤り |
| 6 | `/actress/1075673` | 女優・坂井なるは | 薄ページ（1本） |
| 7 | `/videoa/genre/1069` | ジャンル・不倫 | OK |
| 8 | `/actress/1085397` | 女優・本郷愛 | watchwords 対象 |
| 9 | `/actress/1103660` | 女優・里海ゆうひ | 薄ページ |
| 10 | `/actress/1089411` | 女優・葵ななせ | 薄ページ |
| 11 | `/videoa/gqhb00022` | 作品 | 品番正規化・title/H1 共通化対象 |
| 12 | `/videoa/genre/5011` | ジャンル・放尿・お漏らし | **noindex（政策）** |
| 13 | `/videoa/genre/4021` | ジャンル欠落 | 専用 noindex メタ（root default 禁止） |
| 14 | `/actress/1079035` | 女優・星乃莉子 | OK寄り |
| 15 | `/videoa/genre/5075` | ジャンル欠落 | 同上 |
| 16 | `/videoa/genre/4118` | ジャンル欠落 | 同上 |
| 17 | `/videoc/genre` | ジャンル index | OK |
| 18 | `/digital_doujin/genre/156004` | ジャンル・動画ファイル | **noindex（政策）** |
| 19 | `/actress/1046237` | 女優・葵百合香 | OK寄り |
| 20 | `/videoa/ipzz00143` | 作品 | 品番正規化・title/H1 共通化対象 |

追加監視（高順位・低 CTR）: `/videoa/sone00543`, `/videoc/neki002`

## メタ文言テンプレート（実装ヘルパーと同期）

### 女優詳細
- title: `{女優名}の出演動画・作品一覧（{本数}本）｜サンプル比較｜FANZA Portal`（本数≥3）
- H1: title からブランド suffix を除いた文言（`｜サンプル比較` を含む）
- description: `{女優名}の出演動画・作品一覧。全{本数}本を…`

### 作品詳細
- title: `{短縮作品名}（{女優名}）【{品番}】｜…｜FANZA Portal`（品番は `GQHB-00022` 形式）
- H1: title から `｜FANZA Portal` を除いたコア（短縮ロジック共有）
- description: `『{作品名}』（{女優名}）【品番{品番}】の見どころを掲載。…`（目標 80〜120 文字）

### ジャンル詳細
- title: `「{ジャンル名}」の{カテゴリ}人気・新着作品一覧｜FANZA Portal`
- 欠落時: `{カテゴリ}ジャンル（見つかりません）` + **noindex**（FANZA 先頭の root default は使わない）

### 一覧ページ
- `/videoa`: `動画(AV)人気・新着一覧｜女優名・品番で探せる｜FANZA Portal`
- `/comic`: `コミック人気・新着一覧｜ジャンル名で探せる｜FANZA Portal`
- `/digital_doujin`: `同人作品人気・新着一覧｜ジャンル名・サークルで探せる｜FANZA Portal`

## 触らないもの

- canonical 規則
- `with*IndexingRobots` / indexable 政策（例: 5011・156004 の noindex）
- ブランドは title 末尾 `｜FANZA Portal` のみ
