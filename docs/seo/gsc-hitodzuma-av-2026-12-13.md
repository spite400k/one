# GSC 調査: hitodzuma-av（2026-12-13）

対象: **https://hitoduma.vercel.app**（`SITE_ID=hitodzuma-av` / 人妻AVナビ）  
※ホストは `hitoduma`（z 無し）。SITE_ID の `hitodzuma` とは綴りが違うが設定どおり。  
エクスポート: `data/seo/exports/hitodzuma-av/2026-12-13/`  
補助: `data/seo/sites/hitodzuma-av/`（API Daily）  
設定: [`sites/hitodzuma-av.json`](../../sites/hitodzuma-av.json)  
方針参照: [focus-sites-2026-11.md](../ops/focus-sites-2026-11.md)（**本命②**）

ステータス: **調査のみ（施策・コード変更なし）**

---

## 結論

| 観点 | 判定 |
|------|------|
| ホスト整合 | **一致**（`seo.siteUrl` = `https://hitoduma.vercel.app`） |
| 検索流入 | **ゼロ**（28日: 表示 0 / クリック 0） |
| 主KW「人妻」 | クエリ表 **空**（表示自体が無い） |
| インデックス | 登録済み **1**（トップのみ）。検出未登録 **275**（作品261中心） |
| 本命②としての状態 | **未点火**。jukujo（表示53・Valid39）よりかなり弱い。ハブのクロール促進が先 |

---

## 1. パフォーマンス（過去28日）

ソース: `https___hitoduma.vercel.app_-Performance-on-Search-2026-12-13.zip`  
フィルタ: ウェブ / 過去28日

| 指標 | 値 |
|------|-----|
| 表示 | **0** |
| クリック | **0** |
| クエリ / ページ / 国 / デバイス | **すべて空** |

日次チャートも 11/14–12/11 すべて表示 0。  
本命3本のうち、この窓では **検索信号が最も弱い部類**（ntr と同型の無信号）。

### API 側との照合

| ファイル | 状態 |
|----------|------|
| `watchwords.json` | **空**（Daily の matched が測れない） |
| `discovered-candidates.json`（2026-12-11, 28日） | candidates **空**（表示ゼロと一致） |
| `index-inspection.json` | `/` は PASS（登録済み）。`/new` `/actress` は未登録寄り（11月末時点） |

---

## 2. カバレッジ概観

ソース: Coverage / Coverage-Valid / Drilldown

| 区分 | 件数 | 備考 |
|------|------|------|
| 登録済み（Valid） | **1** | `/` のみ。前回クロール **2026-11-14** |
| 検出 - インデックス未登録 | **275** | 明細全件。ほぼ未クロール日付 |
| クロール済み - インデックス未登録 | **0**（合格） | Drilldown 表は空 |
| noindex により除外 | **1** | Drilldown ZIP 未同梱（中身不明） |

Coverage チャート: 11/14 以降「未登録 〜274–278 / 登録済み 1」でほぼ固定。表示回数列は全日 0。

### Valid

| URL | 前回のクロール |
|-----|----------------|
| `https://hitoduma.vercel.app/` | 2026-11-14 |

トップ以外（`/new` `/actress` `/videoa`）は Valid に無い。

### 検出 - インデックス未登録（275件・内訳）

すべて `前回のクロール=1970-01-01`（未クロール扱い）。

| タイプ | 件数 | 例 |
|--------|------|-----|
| `/videoa/{cid}` | **261** | 作品詳細 |
| `/ranking...` | 6 | ランキングハブ・週次 |
| `/new` | 1 | 新着 |
| `/actress` | 1 | 女優ハブ |
| `/videoa` | 1 | フロア |
| `/videoa/genre/1039` | 1 | ジャンル |
| 静的 | 4 | `/about` `/campaigns` `/dmm-premium` `/guide/...` |

sitemap 検知は厚いが、**クロールがトップ以外に広がっていない**。

### URL 検査（API・参考）

`index-inspection.json`（2026-11-24〜）:

| URL | 概況 |
|-----|------|
| `/` | PASS・送信して登録 |
| `/new` | 検出 - インデックス未登録 |
| `/actress` | 未認識 → 後に検出未登録寄り |

本 UI エクスポートの Valid=1 と整合。

---

## 3. 解釈

1. **本命②なのに検索ゼロ**  
   GSC・sitemap は済だが、28日窓で表示が出ていない。点火判定（focus-sites）にはまだ遠い。

2. **インデックスの受け皿がトップ1枚**  
   jukujo は Valid39・主KW以外でも表示あり。hitodzuma は Valid1・表示0。差は大きい。

3. **275件の未登録は未クロール洪水**  
   作品261をバラ撒くより、`/new` `/videoa` `/actress` の URL 検査・再クロールが先。

4. **watchwords が空**  
   主KW「人妻」「人妻 AV」等を登録しないと Daily で主戦クエリを追えない。

5. **noindex 1件は未確認**  
   追加 Drilldown が無いと中身不明（ハブ誤爆でないかだけ確認したい）。

---

## 4. 次アクション（優先度・提案のみ）

本命のため優先度は監視サイトより高い。ただし CTR 実験は母数ゼロなのでまだ早い。

| 優先 | 内容 | ねらい |
|:----:|------|--------|
| 1 | `/new` `/videoa` `/actress`（＋代表作品1）の URL 検査・インデックス登録リクエスト | Valid をハブ数本へ |
| 2 | sitemap 再送信の確認 | 検知済み275のクロール促進 |
| 3 | `watchwords.json` に `人妻` / `人妻AV` / `人妻 新作` 等を `/` `/new` 向け登録 | Daily 監視 |
| 4 | noindex 1件の Drilldown エクスポート | 意図どおりか確認 |
| — | 作品261の一括 index・title/CTR | **表示が出るまでしない** |

点火判定: 現状は「表示ほぼ無い」。ジャンルKW表示が出るまで title/CTR より **ハブのインデックスと監視 KW**。

---

## 5. データ配置メモ

```text
data/seo/exports/hitodzuma-av/2026-12-13/
  https___hitoduma.vercel.app_-Performance-on-Search-2026-12-13.zip
  https___hitoduma.vercel.app_-Coverage-2026-12-13.zip
  https___hitoduma.vercel.app_-Coverage-Valid-2026-12-13.zip
  https___hitoduma.vercel.app_-Coverage-Drilldown-2026-12-13.zip      # 検出-未登録 275
  https___hitoduma.vercel.app_-Coverage-Drilldown-2026-12-13 (1).zip  # クロール済-未登録（空）
  _extracted/
```

---

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-12-13 | 初版: Performance ゼロ / Valid1 / 未登録275内訳 |
