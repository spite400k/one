# GSC 調査: nanpa-videoc（2026-12-13）

対象: **https://nanpa.vercel.app**（`SITE_ID=nanpa-videoc` / ナンパ素人ナビ）  
エクスポート: `data/seo/exports/nanpa-videoc/2026-12-13/`  
設定: [`sites/nanpa-videoc.json`](../../sites/nanpa-videoc.json)  
方針参照: [focus-sites-2026-11.md](../ops/focus-sites-2026-11.md)（videoc は本命外・**監視のみ**）

ステータス: **調査のみ（施策・コード変更なし）**  
定義更新（2026-12-13）: `nanpa.vercel.app` を `nanpa-videoc` に紐づけ。旧 menseste 紐づけは解消。

---

## 結論

| 観点 | 判定 |
|------|------|
| ホスト整合 | **一致**（`seo.siteUrl` = `https://nanpa.vercel.app`） |
| 検索流入 | **未点火**（28日: 表示 2 / クリック **0**） |
| 主KW「ナンパ」 | クエリ表 **空**（表示2件のみ・キーワード未特定） |
| インデックス | 登録済み **1**（トップのみ）。検出未登録 **18** + クロール済未登録 **1** |
| 運用 | 監視のみ。本命3本より先に大規模施策しない |

---

## 1. パフォーマンス（過去28日）

ソース: `https___nanpa.vercel.app_-Performance-on-Search-2026-12-13.zip`  
フィルタ: ウェブ / 過去28日

| 指標 | 値 |
|------|-----|
| 表示 | **2**（日本・モバイルのみ） |
| クリック | **0** |
| CTR | 0% |
| 平均掲載順位 | 18.5 |

### 日次

- 11/22: 表示 1（順位 20）
- 12/9: 表示 1（順位 17）
- それ以外の日は 0

### クエリ / ページ

| 区分 | 内容 |
|------|------|
| クエリ.csv | **空** |
| ページ | `https://nanpa.vercel.app/` のみ（表示 2） |

---

## 2. カバレッジ

| 区分 | 件数 | 備考 |
|------|------|------|
| 登録済み（Valid） | **1** | `/` 、前回クロール 2026-11-15 |
| 検出 - インデックス未登録 | **18** | すべて `1970-01-01`（未クロール扱い） |
| クロール済み - インデックス未登録 | **1** | `/videoc/pai019`（2026-11-17） |

### Valid

| URL | 前回のクロール |
|-----|----------------|
| `https://nanpa.vercel.app/` | 2026-11-15 |

### 検出 - インデックス未登録（18件）

| 種別 | URL |
|------|-----|
| 静的・ハブ | `/about` `/campaigns` `/dmm-premium` `/guide/international-purchase` `/new` |
| ランキング | `/ranking` `/ranking/genre/access` `/likes` `/weekly` `/weekly/2026-w46` |
| フロア | `/videoc` |
| 作品 | `/videoc/mfcs119` `/orec759` `/orecz339` `/peep027` `/peep048` `/peep180` `/sdot003` |

### クロール済み - インデックス未登録（1件）

| URL | 前回のクロール |
|-----|----------------|
| `/videoc/pai019` | 2026-11-17 |

---

## 3. 解釈

1. **定義と GSC ホストは揃った**（ナンパ運用）
2. **検索信号はほぼ無い**（表示2・クエリ空・Valid=1）
3. **未登録18件は sitemap 検知止まり**の可能性が高い
4. Vercel 側の `SITE_ID` が本当に `nanpa-videoc` か（旧 menseste のままになっていないか）はデプロイ設定で要確認

---

## 4. 次アクション（提案のみ）

| 優先 | 内容 |
|:----:|------|
| 1 | Vercel プロジェクト（`nanpa.vercel.app`）の `SITE_ID` / `NEXT_PUBLIC_SITE_ID` を `nanpa-videoc` に揃えて Redeploy |
| 2 | GSC sitemap 送信・`/` `/new` 代表作品の URL 検査 |
| 3 | 再開時に `ナンパ` / `ナンパ 素人` 等を watchwords 候補へ |
| — | 大量 index・CTR 実験 | **母数が出るまでしない** |

---

## 5. データ配置メモ

```text
data/seo/exports/nanpa-videoc/2026-12-13/
  https___nanpa.vercel.app_-Performance-on-Search-2026-12-13.zip
  https___nanpa.vercel.app_-Coverage-*.zip
  _extracted/
```

---

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-12-13 | 初版（当時は menseste 誤紐づけとして記載） |
| 2026-12-13 | 定義修正後: `nanpa-videoc` ↔ `nanpa.vercel.app` として再整理 |
