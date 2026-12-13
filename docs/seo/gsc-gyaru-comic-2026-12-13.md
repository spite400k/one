# GSC 調査: gyaru-comic フォルダ（2026-12-13）

フォルダ: `data/seo/exports/gyaru-comic/2026-12-13/`  
意図した SITE_ID: `gyaru-comic`（ギャルコミックナビ）  
設定: [`sites/gyaru-comic.json`](../../sites/gyaru-comic.json) → `seo.siteUrl` = `https://gyaru-comic.vercel.app`  
方針: [focus-sites-2026-11.md](../ops/focus-sites-2026-11.md)（comic は **凍結**）

ステータス: **調査のみ（施策・コード変更なし）**

---

## 結論（最重要）

| 観点 | 判定 |
|------|------|
| この ZIP の実ホスト | **`https://gyaru-gyaru.vercel.app`** |
| 検知されたパス | **ほぼすべて `/videoc/...`**（コミックではない） |
| 検索クエリ | 「ギャル**動画**ナビ」（コミック意図と不一致） |
| `gyaru-comic` の定義 URL | `https://gyaru-comic.vercel.app`（本バッチに **エクスポート無し**） |
| したがって | **「ギャルコミック」サイトの GSC 分析にはなっていない** |
| 検索流入（ZIP 内） | 表示 **7** / クリック **0**（トップのみ） |
| インデックス（ZIP 内） | Valid **1**（`/`）。検出未登録 **35** |

本ファイルの数値はすべて **`gyaru-gyaru.vercel.app`（中身は videoc 系）** の話。  
comic 定義の評価や、`gyaru-comic.vercel.app` の指数は別途が必要。

---

## 0. ホスト・フロアの食い違い

| ラベル | 値 |
|--------|-----|
| 本フォルダの ZIP 名 | `https___gyaru-gyaru.vercel.app_-...` |
| `gyaru-comic` の `seo.siteUrl` | `https://gyaru-comic.vercel.app`（フロア `comic`） |
| `gyaru-videoc` の `seo.siteUrl` | `https://gyaru-videoc.vercel.app`（フロア `videoc`） |
| 実ホスト上の未登録 URL | `/videoc/*` 20作品 + ランキング・ハブ（**comic URL ゼロ**） |
| 上位クエリ | `ギャル 動画ナビ` / `ギャル動画ナビ` |

推奨:

1. この ZIP 群のラベルを `gyaru-videoc`（または実 `SITE_ID`）へ寄せる  
2. Vercel の `gyaru-gyaru.vercel.app` で動いている `SITE_ID` を確認し、定義の `seo.siteUrl` と揃える  
3. 本当に comic を測るなら `gyaru-comic.vercel.app` の GSC を別取得

---

## 1. パフォーマンス（過去28日）— gyaru-gyaru.vercel.app

ソース: `https___gyaru-gyaru.vercel.app_-Performance-on-Search-2026-12-13.zip`  
フィルタ: ウェブ / 過去28日

| 指標 | 値 |
|------|-----|
| 表示 | **7**（日本・モバイルのみ） |
| クリック | **0** |
| CTR | 0% |
| 平均掲載順位 | 約 11.4 |

### 日次（表示があった日）

| 日付 | 表示 | 順位 |
|------|------|------|
| 11/15 | 2 | 9.5 |
| 11/16 | 1 | 9 |
| 11/23 | 1 | 14 |
| 11/28 | 1 | 10 |
| 11/29 | 1 | 8 |
| 12/5 | 1 | 20 |

### 上位クエリ（全件）

| クエリ | クリック | 表示 | 順位 |
|--------|----------|------|------|
| ギャル 動画ナビ | 0 | 1 | 14 |
| ギャル動画ナビ | 0 | 1 | 20 |

ブランド系・動画ニュアンス。コミック主KW（`ギャル 漫画` 等）は **出ていない**。

### 上位ページ

| ページ | クリック | 表示 | 順位 |
|--------|----------|------|------|
| `https://gyaru-gyaru.vercel.app/` | 0 | **7** | 11.4 |

---

## 2. カバレッジ — gyaru-gyaru.vercel.app

| 区分 | 件数 | 備考 |
|------|------|------|
| 登録済み（Valid） | **1** | `/` 、前回クロール 2026-11-14 |
| 検出 - インデックス未登録 | **35** | すべて `1970-01-01` |
| クロール済み - インデックス未登録 | **0** | 表は空 |

### Valid

| URL | 前回のクロール |
|-----|----------------|
| `https://gyaru-gyaru.vercel.app/` | 2026-11-14 |

### 検出 - インデックス未登録（35件・内訳）

| タイプ | 件数 | 内容 |
|--------|------|------|
| `/videoc/{cid}` | **20** | 素人動画作品 |
| `/ranking...` | 7 | うち `videoc` 付きランキングあり |
| `/videoc` `/videoc/genre/8503` | 2 | フロア・ジャンル |
| `/new` | 1 | 新着 |
| 静的 | 4 | `/about` `/campaigns` `/dmm-premium` `/guide/...` |
| `/comic...` | **0** | コミックパス無し |

---

## 3. 解釈

1. **フォルダ名（comic）とデータ（videoc ホスト）が一致しない**  
   nanpa フォルダ問題と同型。取り違えたまま施策すると危険。

2. **実ホストは videoc 運用に見える**  
   パス・クエリとも「ギャル動画」。comic 凍結リストの評価材料には使えない。

3. **検索は弱いがゼロではない**  
   表示7・順位帯は一桁〜20。クリックは無し。Valid はトップのみ。

4. **運用方針**  
   comic / 当該ホストとも本命外。定義・Vercel `SITE_ID`・GSC プロパティの三点セットを揃えるのが先。

---

## 4. 次アクション（提案のみ）

| 優先 | 内容 |
|:----:|------|
| 1 | `gyaru-gyaru.vercel.app` の Vercel `SITE_ID` を確認（`gyaru-videoc` 想定） |
| 2 | 確認後、`seo.siteUrl` / exports フォルダ名 / GSC プロパティを一致させる |
| 3 | comic を見るなら `gyaru-comic.vercel.app` の有無を別途確認 |
| — | コミック向け CTR・大量 index | **データ取り違え解消までしない** |

---

## 5. データ配置メモ

```text
data/seo/exports/gyaru-comic/2026-12-13/   # フォルダ名は comic だが中身は gyaru-gyaru.vercel.app
  https___gyaru-gyaru.vercel.app_-Performance-on-Search-2026-12-13.zip
  https___gyaru-gyaru.vercel.app_-Coverage-*.zip
  _extracted/
```

---

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-12-13 | 初版: ホスト取り違え・videoc パス混入を明記 |
