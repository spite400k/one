# GSC 調査: futanari-comic（2026-12-13）

対象プロパティ: **https://futanari.vercel.app/**（GSC URL プレフィックス）  
`SITE_ID=futanari-comic` / ブランド: ふたなりコミックナビ  
エクスポート: `data/seo/exports/futanari-comic/2026-12-13/`  
設定: [`sites/futanari-comic.json`](../../sites/futanari-comic.json)  
方針参照: [focus-sites-2026-11.md](../ops/focus-sites-2026-11.md)（comic は **凍結**）

ステータス: **調査のみ（施策・コード変更なし）**  
補助 API データ: `data/seo/sites/futanari-comic/` は **未整備**

---

## 結論

| 観点 | 判定 |
|------|------|
| 検索流入 | **未点火**（28日: 表示 23 / クリック **0**） |
| 主KW「ふたなり」系 | クエリに **登場**（クリックはゼロ） |
| インデックス | 登録済み **1**（トップのみ）。検出未登録 **15** |
| ホスト整合 | **不一致**: GSC/実URL は `futanari.vercel.app`、JSON `seo.siteUrl` は `futanari-comic.vercel.app` |
| 運用優先 | 凍結対象。本命3本より先に手を入れない。直すならホスト/sitemap/インデックス供給の整合が先 |

---

## 0. ホスト・設定の注意

| 項目 | 値 |
|------|-----|
| GSC エクスポートのホスト | `https://futanari.vercel.app` |
| `sites/futanari-comic.json` → `seo.siteUrl` | `https://futanari-comic.vercel.app` |
| Vercel 代表名（multi-site） | `one-futanari`（comic フロア代表） |
| フロア | `ebook` / `comic`、固定ジャンル「ふたなり」、`lockGenreFilter: true` |
| 女優ハブ | OFF |

エクスポート ZIP 名も `https___futanari.vercel.app_-...`。  
**本番として測れているのは `futanari.vercel.app` 側**。JSON の `futanari-comic.vercel.app` が未使用／別ホストなら、sitemap・canonical・GSC の取り違えリスクがある。

---

## 1. パフォーマンス（過去28日）

ソース: `https___futanari.vercel.app_-Performance-on-Search-2026-12-13.zip`  
フィルタ: ウェブ / 過去28日

| 指標 | 値 |
|------|-----|
| 表示（全体） | **23**（日本のみ） |
| クリック | **0** |
| CTR | 0% |
| 平均掲載順位 | 約 22.6 |

### 日次メモ

- 11/19 に表示 1（順位 6）が初出
- 11月下旬〜12月初はほぼ 0〜1
- **12/1 に表示 4**、以降 12/3–11 で細かく継続（1〜3/日）
- クリックは期間中 **一度も無し**

### 上位クエリ（全件）

主ジャンル KW はリストに **入っている**（jukujo-av より意図どおり）。

| クエリ | クリック | 表示 | CTR | 順位 |
|--------|----------|------|-----|------|
| ふたなり コミック | 0 | **6** | 0% | 24.8 |
| ふたなり 漫画 | 0 | 4 | 0% | 39.3 |
| ふたなり 漫画 おすすめ | 0 | 2 | 0% | 48 |
| ふたなり | 0 | 1 | 0% | **6** |
| ふたなり ランキング | 0 | 1 | 0% | 30 |

「ふたなり」単体は順位 6 だが表示 1 のみ → 再現性は未知。

### 上位ページ（全件）

| ページ | クリック | 表示 | 順位 |
|--------|----------|------|------|
| `https://futanari.vercel.app/` | 0 | **23** | 22.6 |

表示は **トップのみ**。作品・ジャンル・ランキング URL の検索表示はゼロ。

### デバイス

| デバイス | 表示 | 順位 |
|----------|------|------|
| モバイル | 19 | 20.3 |
| PC | 4 | 33.5 |

---

## 2. カバレッジ概観

ソース: Coverage / Coverage-Valid / Coverage-Drilldown（問題: 検出 - インデックス未登録）

| 区分 | 件数（チャート最終付近） | 備考 |
|------|--------------------------|------|
| 登録済み（Valid） | **1** | `/` のみ。前回クロール **2026-11-15** |
| 検出 - インデックス未登録 | **15** | 重大な問題として報告。明細は下表 |
| noindex 除外など | エクスポート無し | 本バッチに Drilldown は未登録系のみ |

チャート（Coverage）: 11/16 頃から「未登録 〜18→15 / 登録済み 1」。表示回数列は Coverage 側でも 0〜4 程度で Performance と整合。

### 登録済み

| URL | 前回のクロール |
|-----|----------------|
| `https://futanari.vercel.app/` | 2026-11-15 |

トップ以外が Valid に無い。`/new` `/comic` 作品詳細も未登録。

### 検出 - インデックス未登録（15件・全件）

すべて `前回のクロール=1970-01-01` → **未クロール扱い**（sitemap 検知のみ）の可能性が高い。

| URL |
|-----|
| `/about` |
| `/campaigns` |
| `/comic` |
| `/comic/b073bktcm07063` |
| `/comic/b241bktur01080` |
| `/comic/genre/59` |
| `/comic/k740aplst06776` |
| `/dmm-premium` |
| `/guide/international-purchase` |
| `/new` |
| `/ranking` |
| `/ranking/genre/access` |
| `/ranking/genre/likes` |
| `/ranking/genre/weekly` |
| `/ranking/genre/weekly/2026-w46` |

ハブ・静的・作品3・ジャンル1・ランキング系が「知られているがクロールされていない」状態。

---

## 3. 解釈

1. **検索意図の入口はある**  
   「ふたなり コミック／漫画」でトップが表示されている。ジャンル特化としてのクエリ適合は jukujo（主KW未登場）より良い。

2. **インデックスが極端に薄い**  
   Valid=1 のまま約1か月（11/15 以降トップの再クロール痕跡なし）。表示が出てもページバリエーションが無く、クリック転換の土台がない。

3. **供給とクロールが止まっている**  
   未登録15件はすべて未クロール日付。sitemap 送信・URL 検査・内部リンク／クロール許可の確認が未了、または凍結方針で触っていない状態と整合。

4. **ホスト不一致は要記録**  
   設定 JSON と GSC 実ホストが違う。将来再開するなら `seo.siteUrl` / `NEXT_PUBLIC_SITE_URL` / 実際の Vercel ドメイン / GSC プロパティを揃えるのが先。

5. **運用方針**  
   focus-sites 上 comic は凍結。本命3本の点火前に futanari へ施策リソースを割く優先度は低い。

---

## 4. 次アクション（優先度・提案のみ）

施策は未実施。凍結解除後・またはホスト整理時の推奨順。

| 優先 | 内容 | ねらい |
|:----:|------|--------|
| 1 | `seo.siteUrl` と本番ホスト（`futanari` vs `futanari-comic`）を一致させ、GSC プロパティを一本化 | 計測・canonical・sitemap の取り違え防止 |
| 2 | sitemap 送信状況の確認 + `/` `/new` `/comic` 代表作品の URL 検査 | Valid を 1→ハブ数本へ |
| 3 | 未クロール15件のうちハブ優先でクロール促進（作品のバラ撒きは後） | 表示の受け皿を増やす |
| 4 | 主KW（`ふたなり` / `ふたなり コミック`）を watchwords 候補に（再開時） | Daily 監視 |
| — | title/CTR 実験・大量 index 化 | **今はしない**（母数・Valid 不足＋凍結） |

点火判定の目安: クリックが出る前に、少なくとも **ハブ数本が Valid** かつ主KW表示が安定すること。現状は「クエリ適合の芽はあるがインデックス未整備」。

---

## 5. データ配置メモ

```text
data/seo/exports/futanari-comic/2026-12-13/
  https___futanari.vercel.app_-Performance-on-Search-2026-12-13.zip
  https___futanari.vercel.app_-Coverage-2026-12-13.zip
  https___futanari.vercel.app_-Coverage-Valid-2026-12-13.zip
  https___futanari.vercel.app_-Coverage-Drilldown-2026-12-13.zip
  _extracted/   # 分析用展開
```

---

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-12-13 | 初版: Performance / Coverage / ホスト不一致の整理 |
