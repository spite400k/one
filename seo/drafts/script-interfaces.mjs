/**
 * 案A Layer1 用 — GSC 順位取得スクリプトのインターフェース草案。
 *
 * 実装場所（推奨）:
 *   scripts/seo/fetch_gsc_ranks.mjs
 *   scripts/seo/summarize_rank_delta.mjs
 *
 * 依存（想定）:
 *   googleapis（Search Console API）
 *   サービスアカウントに Search Console プロパティへのアクセス権付与済み
 *
 * CLI:
 *   node scripts/seo/fetch_gsc_ranks.mjs --repo <REPO> --append [--site-url URL]
 *   node scripts/seo/summarize_rank_delta.mjs --repo <REPO> --out <MD_PATH>
 *
 * 注意:
 *   - このファイルは草案メモであり、実行コードではない
 *   - rank-history.json は追記専用（過去エントリを改変しない）
 */

export const FETCH_GSC_RANKS_INTERFACE = {
  inputs: {
    repo: "リポジトリルート",
    append: true,
    siteUrl: "https://www.dmmportal.jp/",
    watchwordsPath: "data/seo/watchwords.json",
    historyPath: "data/seo/rank-history.json",
  },
  gscQuery: {
    // Search Analytics: query × page（watchwords の keyword / targetPath でフィルタ）
    dimensions: ["query", "page"],
    // 前日までの確定寄りデータ。例: endDate=昨日, startDate=昨日（日次スナップショット）
    // 必要なら直近7日平均も別キーで保存可
    rowLimit: 25000,
  },
  historyEntryShape: {
    date: "YYYY-MM-DD", // スナップショット日（UTC）
    source: "gsc",
    rows: [
      {
        keyword: "string",
        page: "/path",
        position: "number|null",
        impressions: "number",
        clicks: "number",
        ctr: "number",
      },
    ],
  },
  rules: [
    "rank:null かつ impressions:0 を未インデックスと自動判定しない",
    "認証JSONや秘密情報を history / log に書かない",
    "watchwords に無い高impressionクエリは候補リストとして別出力してよい（自動大量登録はしない）",
  ],
};

export const SUMMARIZE_DELTA_INTERFACE = {
  compare: "直近スナップショット vs その1つ前",
  markdownSections: [
    "大きく変化したキーワード（position / impressions / clicks / CTR）",
    "observing で nextReviewDate 到来のもの",
    "新規に impressions が出始めた未登録クエリ（上位N件・登録はしない）",
    "データ欠損・APIエラーがあれば明示",
  ],
};

export const INITIAL_DATA_EXAMPLES = {
  watchwords: [
    {
      keyword: "dmm 写真集 ランキング",
      targetPath: "/ebook/photo/ranking",
      priority: "high",
      status: "active",
      intent: "写真集ランキングを確認して作品を選びたい",
      potential: "high",
      improvementCount: 0,
    },
  ],
  rankHistory: [],
  improvementLog: [],
};
