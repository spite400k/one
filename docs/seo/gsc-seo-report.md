# fanzaportal.com GSC 分析レポート & SEO 対応状況

**作成日:** 2026-06-14  
**データソース:** Google Search Console エクスポート（3 ZIP）

- `fanzaportal.com-Coverage-2026-06-14.zip`（カバレッジ）
- `fanzaportal.com-Crawl-stats-2026-06-14.zip`（クロール統計）
- `fanzaportal.com-Performance-on-Search-2026-06-14.zip`（検索パフォーマンス）

**分析期間:** 過去3か月（2026年3月〜6月）

---

## エグゼクティブサマリー

| 指標 | 数値 | 評価 |
|------|------|------|
| 総クリック | **29** | 極めて少ない |
| 総表示回数 | **3,146** | ほぼトップページのみ |
| 平均CTR | **0.92%** | 低い（順位が深いため） |
| 平均掲載順位 | **93〜55位**（改善中） | 5月末から急改善 |
| インデックス済み | **738〜1,575ページ**（減少傾向） | 要注意 |
| 未登録 | **約5,000ページ超** | 深刻 |

**良い点:** 5月29日以降、平均順位が120位台→55位台まで改善。個別作品ページは1〜16位で表示されている。

**悪い点:** トラフィックの99%がトップページ依存。ブランド名「fanza」系クエリに引っ張られており、本来狙うべきロングテール（作品名・女優名・ジャンル）への流入がほぼない。

**結論:** 順位は改善傾向にある一方で、**インデックス数の減少**と**「FANZA」ブランド系クエリへの過度な露出**が最大の課題。技術的なSEOインフラ修正は大部分完了。残りはデプロイ運用とコンテンツ戦略。

---

## 1. 検索パフォーマンス分析

### 1-1. クエリ構成の問題（最重要）

| クエリ | クリック | 表示 | 順位 |
|--------|---------|------|------|
| fanza | 12 | 1,572 | **104位** |
| ファンザ | 1 | 419 | **106位** |
| ふぁんざ | 0 | 107 | 98位 |
| fanza 動画 | 1 | 25 | 65位 |
| 制服とスーツ | 2 | 4 | **16位** |

**問題の本質:**

- 表示の**約80%が「FANZA」ブランド名の誤入力・表記ゆれ**に集中
- これらは公式FANZA（dmm.co.jp）を探しているユーザーが多く、**CTR 0.24〜0.76%** と極めて低い
- 本来の強みである**作品名・女優名・ジャンル系クエリはほぼゼロ**

### 1-2. ページ別パフォーマンス

| ページ | クリック | 表示 | 順位 |
|--------|---------|------|------|
| トップ `/` | 26 | 3,101 | 93位 |
| `/comic/b915awnmg03681` | 2 | 4 | **16位** |
| `/videoc/neki002` | 1 | 1 | **4位** |
| `/videoa/sone00543` | 0 | 3 | **2位** |
| `/videoa/gqhb00022` | 0 | 2 | **1位** |

個別作品ページは**1〜16位で表示されているのにクリックがほぼゼロ**。順位は取れているが、**検索結果での訴求力（タイトル・説明文）が弱い**可能性が高い。

### 1-3. 順位の時系列トレンド

```
3月: 平均 105〜120位（ほぼクリックなし）
4月: 平均  90〜125位
5月16日〜: 急改善開始
5月29日: 64.7位（クリック3件）
6月12日: 54.8位
```

5月下旬からの改善は評価できるが、**絶対順位はまだ50位台**で、1ページ目（1〜10位）には届いていない。

### 1-4. デバイス・地域

| 区分 | 表示 | 順位 |
|------|------|------|
| モバイル | 1,973 | 98位（PCより不利） |
| PC | 928 | 78位 |
| 日本 | 3,016（全体の96%） | — |

---

## 2. インデックス・カバレッジ分析

### 2-1. インデックス状況の推移

| 日付 | 未登録 | 登録済み |
|------|--------|---------|
| 3/17 | 4,901 | **1,575** |
| 5/16 | 5,456 | 945 |
| 6/08 | 5,185 | **752** |

**登録済みページが1,575→752に半減。** サイトが成長しているように見えても、Googleの評価は悪化している可能性がある。

### 2-2. 重大な問題の内訳

| 問題 | ページ数 | 状態 |
|------|---------|------|
| クロール済み - インデックス未登録 | **2,536** | 検証失敗 |
| 検出 - インデックス未登録 | **2,303** | 未登録 |
| ページにリダイレクトあり | 151 | 検証前 |
| 重複（ユーザーが正規を選択せず） | 82 | 検証前 |
| 見つかりませんでした（404） | 24 | 検証前 |
| 重複（Googleが別URLを正規に選択） | 17 | 検証前 |
| ソフト404 | **72** | 除外 |

**2,536ページが「クロール済みだがインデックス拒否」** — 典型的な「薄いコンテンツ」「重複コンテンツ」のシグナル。

### 2-3. URL検査で失敗していた重要ページ

```
/comic          ← コミック一覧
/new            ← 新着
/actress        ← 女優一覧
/ranking/videoa/weekly  ← 週間ランキング
/about, /campaigns      ← 固定ページ
```

ナビゲーションの中核ページがインデックス検証に失敗していた。②の品質改善で対応済み。

---

## 3. クロール統計分析

### 3-1. レスポンスコード

| レスポンス | 比率 |
|-----------|------|
| 200 OK | 73.9% |
| **301 リダイレクト** | **25.8%** |
| 404 | 0.24% |
| ページアクセスエラー | 0.08% |

**301が全体の約4分の1** — `fanzaportal.com` → `www.fanzaportal.com` へのリダイレクト（1,218リクエスト）と旧URL（`/videos/` → `/videoc/` 等）がクロールバジェットを消費。

### 3-2. ホスト別クロール

| ホスト | リクエスト |
|--------|-----------|
| www.fanzaportal.com | 3,535 |
| fanzaportal.com（非www） | 1,218 |
| bltl.fanzaportal.com | 165 |
| www.bltl.fanzaportal.com | 4 |
| av.fanzaportal.com | 1 |

### 3-3. 応答時間のスパイク

- 5/25: **2,969ms**
- 6/10: **1,451ms**

通常200〜600msのところ、突発的に遅延。サーバー負荷やISR再生成のタイミングが影響している可能性。

---

## 4. コード上で発見した技術的問題（当初）

### 4-1. サイトマップのバグ → ✅ 修正済み

```js
// 修正前（バグ）
const videoaPaths = contentData.videoc.map(id => ({ loc: `/videoa/${id}` }));
const doujinPaths = contentData.digital_doujin.map(id => ({ loc: `/digital_digital_doujin/${id}` }));

// 修正後
const videoaPaths = contentData.videoa.map(id => ({ loc: `/videoa/${id}` }));
const doujinPaths = contentData.digital_doujin.map(id => ({ loc: `/digital_doujin/${id}` }));
```

### 4-2. 構造化データ（JSON-LD）の誤URL → ✅ 修正済み

| 問題 | 内容 | 状態 |
|------|------|------|
| A | `/videoc/genre` が `/videoa/genre/{id}` を出力 | ✅ 修正 |
| B | `GenreJsonLd` が `example.com` を使用 | ✅ `getSiteUrl()` に統一 |
| C | ジャンル詳細が `digital_videoc` 等の誤パス | ✅ `floor` に修正 |
| D | 週間ランキング JSON-LD が `/ranking/digital/videoa/...` | ✅ `/ranking/videoa/weekly/...` に修正 |

### 4-3. canonical・末尾スラッシュ → ✅ 修正済み

- `metadataBase` を `layout.tsx` に追加
- 女優詳細・週間ランキング詳細に canonical 追加
- 内部リンクの末尾スラッシュをサイトマップと統一

### 4-4. ランキング内部リンクのバグ → ✅ 修正済み（2026-06-14）

- `/ranking/likes` の `/ranking/ebook/comic/likes` 等の404リンクを削除
- `/ranking/${type}-weekly`（`/ranking/likes-weekly` 等）の404リンクを修正
- `RankingGenreLinks` コンポーネント + `rankingHubLinks.ts` で全ランキングハブに統一

---

## 5. 実装済み対応一覧

| # | 内容 | 主な変更ファイル | 状態 |
|---|------|-----------------|------|
| ① | サイトマップのバグ修正 | `next-sitemap.config.js` | ✅ |
| ② | 失敗URLの品質改善 | `ListingPageHero.tsx`, `/comic`, `/actress`, `/new`, `/campaigns` | ✅ |
| ③ | ソフト404対策 | `isValidDetailItem.ts`, `getDetailItemById`, 女優詳細 | ✅ |
| ⑥ | canonical / JSON-LD / 末尾スラッシュ | `siteUrl.ts`, `GenreJsonLd`, `GenreIndexContent.tsx` 等 | ✅ |
| ⑦ | インデックス対象の絞り込み | `indexingPolicy.ts`, `resolveProductIndexable.ts`, `scripts/indexingPolicy.js` | ✅ |
| ⑩ | bltl サブドメインの整理 | `isBlockedCrawlHost.ts`, `robots.ts`, `middleware.ts`, `next.config.ts` | ✅ |
| — | ランキング内部リンク修正 | `RankingGenreLinks.tsx`, `rankingHubLinks.ts` | ✅ |

### ⑦ インデックス判定基準（商品詳細）

次のいずれかを満たすページのみ **index + sitemap 掲載**:

1. 週間ランキングに一度でも掲載（`dmm_weekly_rankings`）
2. レビュー 5件以上 かつ 平均 3.5 以上
3. 掲載から 90 日以内の新着

**常にインデックス対象（変更なし）:**

- トップ・一覧・固定ページ（`/about`, `/campaigns` 等）
- 女優ページ（全件）
- ジャンル一覧・ジャンル詳細
- 週間ランキング（一覧 + 過去週）← `sitemap-weekly-ranking.xml` 追加

### ⑩ bltl サブドメイン対策

| 対策 | 内容 |
|------|------|
| 301 リダイレクト | `bltl.fanzaportal.com` → `www.fanzaportal.com` |
| 動的 robots.txt | bltl ホストでは `Disallow: /` |
| middleware | bltl への `/robots.txt` は全拒否、その他は www へ 301 |

---

## 6. あとやるべき対応

### 6-1. デプロイ・運用（最優先）

コードは入っていても、**本番に反映しないと効果が出ません**。

| 優先度 | タスク | 内容 |
|--------|--------|------|
| 🔴 | デプロイ | middleware / robots.ts / noindex ロジック / ランキングリンク修正を本番反映 |
| 🔴 | サイトマップ再生成 | `npm run generate:content`（ビルド時に自動実行: `npm run build`） |
| 🔴 | GSC 再送信 | 新しい `sitemap.xml` を Search Console に登録 |
| 🔴 | 環境変数確認 | `NEXT_PUBLIC_SITE_URL=https://www.fanzaportal.com`（非www だと canonical がずれる） |
| 🟠 | 再クロール依頼 | 重要URL（トップ、`/comic`、`/videoc/genre`、`/ranking/videoa/weekly` 等）を URL 検査 |
| 🟠 | GSC プロパティ | www版を優先（両プロパティがある場合） |

### 6-2. コード上の残課題（低〜中優先）

| 優先度 | 項目 | 内容 | 推奨対応 |
|--------|------|------|----------|
| 🟠 | `next-sitemap.config.js` | ビルド未使用、`generateRobotsTxt: true` が `robots.ts` と競合しうる | 削除 or `generateRobotsTxt: false` にして役割を明確化 |
| 🟡 | `ItemGrid` / `ActressGrid` | 空一覧時の `<meta noindex>` は App Router で無効 | metadata API 経由に変更、または削除 |
| 🟡 | `av.fanzaportal.com` | GSCで1リクエスト、未ブロック | bltl と同様にブロックするか判断 |
| 🟡 | ランキングリンクのテスト | `rankingHubLinks.test.ts` は追加済み | コンポーネント統合テストは任意 |

### 6-3. コンテンツ戦略（中長期・コード外）

当初提案のうち、**コンテンツ・UX改善**として残っている施策:

| # | 内容 | 詳細 |
|---|------|------|
| ④ | クエリ戦略の転換 | 「fanza」ブランド名での上位表示は非効率。title/H1/description を**作品名・女優名・ジャンル名**中心に再設計（`.cursor/rules/seo.mdc` 参照） |
| ⑤ | 個別作品ページの CTR 改善 | 順位1〜16位でクリック0のページが多数。title/description に女優名・ジャンル・評価を含める。Product schema の充実 |
| ⑧ | 内部リンク強化 | 順位が良い個別ページから関連作品・女優・ジャンルへのリンクを増やす。トップ以外のページが検索結果に出るようにする |
| ⑨ | モバイル順位改善 | モバイル98位 vs PC 78位。Core Web Vitals・モバイル表示の最適化。Googlebotの68%がスマートフォン |

---

## 7. 現実的な目標設定

| フェーズ | 目標 | 期間 |
|---------|------|------|
| 短期 | デプロイ・サイトマップ再生成・GSC再送信 | 1週間 |
| 中期 | 一覧ページのインデックス回復（752→1,000以上） | 1か月 |
| 長期 | ロングテールクエリ（作品名・ジャンル）で月100クリック | 3か月 |

「fanza」での1位狙いは公式サイトとの競合のため現実的ではない。**「作品名 + レビュー」「女優名 + 作品一覧」「ジャンル名 + おすすめ」** といったロングテールで、すでに16位以内に入っているクエリ（制服とスーツ等）を拡大する戦略が有効。

---

## 8. 重要ファイル一覧（参照用）

```
src/lib/siteUrl.ts
src/lib/seo/indexingPolicy.ts
src/lib/seo/resolveProductIndexable.ts
src/lib/seo/withProductIndexingRobots.ts
src/lib/isBlockedCrawlHost.ts
src/lib/isValidDetailItem.ts
src/lib/ranking/rankingHubLinks.ts
src/components/ranking/RankingGenreLinks.tsx
src/components/common/ListingPageHero.tsx
src/components/genre/GenreIndexContent.tsx
src/app/robots.ts
middleware.ts
scripts/generateContentIds.js
scripts/indexingPolicy.js
next-sitemap.config.js
.cursor/rules/seo.mdc
```

---

## 9. チェックリスト（デプロイ後）

- [x] 本番デプロイ完了
- [x] `NEXT_PUBLIC_SITE_URL` が `https://www.fanzaportal.com` であることを確認
- [x] `npm run generate:content` でサイトマップ再生成
- [x] GSC に新しい sitemap を送信
- [x] URL検査で重要ページの再クロール依頼
- [x] 1〜2週間後に GSC でインデックス数・301比率・ソフト404数を再確認（→ [10. 2週間後フォローアップ（2026-07-11）](#10-2週間後フォローアップ2026-07-11)）
- [ ] 女優ページ CTR 改善のデプロイ・効果測定
- [ ] ④⑧⑨ のコンテンツ戦略を順次着手

---

## 10. 2週間後フォローアップ（2026-07-11）

**データソース:** GSC エクスポート（2026-07-11）  
**パフォーマンス期間:** 過去28日間 / **カバレッジ:** 約3か月

### 10-1. 前回比サマリー

| 指標 | 前回（6/14） | 今回（7/11） | 変化 |
|------|-------------|-------------|------|
| クリック | 29（3か月） | **5**（28日） | 期間差あり |
| 表示回数 | 3,146 | **423** | 期間差あり |
| CTR | 0.92% | **1.18〜1.34%** | 改善 |
| 平均掲載順位 | 93→55位台 | **61.8位** | 改善 |
| インデックス済み | 752（6/8） | **703**（6/14以降横ばい） | 絞り込み後安定 |
| 301比率 | 25.8% | **34.4%** | 悪化 |
| bltlクロール | 165 | **39** | 大幅改善 |

### 10-2. 施策別効果

| 施策 | 判定 | 根拠 |
|------|------|------|
| ⑤ 作品詳細 CTR | 出始め | CTR・順位改善。クリックはまだ5件 |
| ⑦ インデックス絞り込み | 意図通り | 703で安定、noindex 24件 |
| ⑩ bltlブロック | 明確 | 165→39 |
| ② 一覧品質 | 出始め | `/comic`, `/videoa`, `/videoc/genre` が検索表示 |
| ③ ソフト404 | 一部改善 | 404 24→13、ソフト404 72は横ばい |

### 10-3. 新たな優先課題

1. **女優ページ CTR** — 7〜13位で表示・クリック0（最大の伸びしろ）
2. **301比率** — 34%に上昇。非www外部流入の継続が主因の可能性
3. **ロングテールクエリ** — 「坂井なるは 動画」「本郷愛」等が出始めたがクリック0

---

## 11. 女優ページ CTR 改善案（実装済み 2026-07-11）

### 対象ページと根拠

GSC（28日間）で女優ページが検索表示されているがクリック0:

| URL | 表示 | 順位 |
|-----|------|------|
| `/actress/1103660` | 2 | **7位** |
| `/actress/1079035` | 2 | **8位** |
| `/actress/1087701` | 2 | **8位** |
| `/actress/1089411` | 3 | **11.7位** |

検索意図は「女優名」「女優名 動画」「女優名 出演作品」が中心。

### 変更前 → 変更後（具体例）

**女優名: 山田花子 / 出演12本 / 代表作「人気作品タイトル」**

| 項目 | 変更前 | 変更後 |
|------|--------|--------|
| title | `山田花子 出演作品一覧・プロフィール｜FANZA Portal` | `山田花子 出演動画・作品一覧（12本）「人気作品タイトル」｜FANZA Portal` |
| description | `山田花子の身長160cm・出身東京などのプロフィール情報。出演作品12本を掲載。ジャンルや…` | `『山田花子』の出演作品12本を掲載。代表作「人気作品タイトル」ほか。身長160cm・出身東京。動画・サンプル・レビューから人気作を比較し…` |

### 実装内容

| ファイル | 変更 |
|----------|------|
| `buildActressProfileDocumentTitle.ts` | 作品数・代表作タイトル・「出演動画」キーワードを title に追加 |
| `buildActressMetaDescription.ts` | 代表作2件・プロフィール・サンプル訴求を description 前方に配置 |
| `actress/[id]/page.tsx` | `pickFeaturedWorks` の結果を metadata に渡す |

### 意図的に変えていないもの

- H1 は女優名のみ（`ActressDetailHero`）— SEO ルール上、title と意味を揃えつつ短く保つ
- 薄い女優ページの `noindex` ロジック — 現状維持

### 効果測定（2〜4週間後）

- 女優ページの CTR（現状 0%）
- 女優名クエリのクリック数
- `/actress/` 配下の表示回数

---

## 12. 内部リンク強化・301対策（2026-07-11 実装）

### 12-1. ⑧ 内部リンク強化

| 箇所 | 対応 |
|------|------|
| 作品詳細 `ItemInfo` | `actress_ids` と女優名を正しく対応付け、`/actress/[id]` へリンク。ID不明時はリンクなし |
| 作品詳細 `ItemInfo` | ジャンル Badge を `/[floor]/genre/[id]` へリンク化 |
| 関連カルーセル | 女優名見出し・「プロフィールを見る →」から `/actress/[id]` へ |
| ジャンル詳細（videoa/videoc） | `GenreActressLinks` — ジャンル内の人気出演女優8名を表示 |

**新規ファイル:**
- `src/lib/actress/buildActressLinksFromItem.ts`
- `src/lib/genre/fetchGenreTopActresses.ts`
- `src/components/genre/detail/_components/GenreActressLinks.tsx`

### 12-2. 301比率の調査結果と対策

**GSC（7/11）での内訳:**

| 原因 | クロール数 | 対応 |
|------|-----------|------|
| 非www `fanzaportal.com` | 907 | middleware で apex → www へ早期301 |
| 旧URL `/videos/` 等 | 少数 | `next.config.ts` で301済み（維持） |
| bltl サブドメイン | 39（165→改善） | ブロック・301済み |
| av サブドメイン | 1 | **新規ブロック・301追加** |

**実装した対策:**

| 対策 | ファイル |
|------|----------|
| apex ドメイン（非www）を middleware で www へ301 | `middleware.ts`, `isBlockedCrawlHost.ts` |
| `av.fanzaportal.com` を bltl と同様にブロック | `isBlockedCrawlHost.ts`, `next.config.ts` |
| 全レスポンスに `Link: rel=canonical` ヘッダー | `middleware.ts` |
| `next-sitemap.config.js` の `generateRobotsTxt: false` | `robots.ts` との競合回避 |

**コード外で推奨（Vercel）:**

- Vercel ドメイン設定で **Primary Domain = www.fanzaportal.com** を確認
- `fanzaportal.com` も追加されている場合、www へリダイレクト設定を確認

### 12-3. 効果測定（2〜4週間後）

- 301比率（現状 34.4%）の低下
- 女優ページへの内部リンク経由のクロール増
- `/actress/` 配下の表示・クリック増

