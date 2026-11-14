# 検討事項: ジャンル別作品ランキングへの主軸移行

記録日: 2026-11-14  
ステータス: v1 実装済み（URL・DB キーはフロア維持）

## 結論（スコープ）

**全サイト一律ジャンル軸にはしない。**  
`filters.defaultGenreNames` があるサイトは **ジャンル軸**（ジャンル内再採番を正）、空のサイトは **フロア軸**（従来どおり）。

特化サイト専用分岐は書かない。`shouldFilterRankingByGenre` / `getRankingAxis()` が契約。

## 順位の定義（v1）

| 軸 | 条件 | 正とする順位 |
|----|------|----------------|
| genre | `defaultGenreNames.length > 0` | フロア週間／アクセス結果を名前フィルタし **1..n 再採番** |
| floor | 空 | DB / RPC のフロア生順位 |

バッジ・ホーム棚・ハブ・`/api/weekly-ranking` も同じ契約に揃える。

フロア共通の「ランキング総評」（`dmm_weekly_ranking_pages.summary`）はジャンル軸サイトでは非表示（`shouldShowWeeklyRankingSummary`）。

## URL

- 当面は `/ranking/{floor}/weekly` 等を維持（SEO 資産）
- 表示文言・メタはジャンル名を前面に（`getRankingChartLabel`）

## データ源

- 週間: 共有 DB `dmm_weekly_rankings`（フロアキー）を読み、アプリ側で絞る
- アクセス／いいね: フロア RPC を `ACCESS_LIKES_GENRE_FETCH_LIMIT` まで取得 → genres enrich → フィルタ。マッチが少ない場合は薄いチャートのまま返す

## v1 でやらないこと

- `/ranking/genre/...` への URL 全面移行
- ジャンル別作品ランキング用テーブル新設
- `/videoa/genre/weekly`（ジャンル同士競争）の改修
- upstream バッチ変更

## 後続

- `genre_id` ベースのマテリアライズ（名前マッチ脆さの解消）
- アクセス／いいね RPC へのジャンル条件
- ジャンル専用 URL + 301

## 関連パス

| パス | 役割 |
|------|------|
| `src/lib/ranking/siteRankingScope.ts` | 軸・ジャンル名・チャートラベル |
| `src/lib/ranking/filterWeeklyByGenre.ts` | 週間の絞り＋再採番 |
| `src/lib/ranking/productWeeklyRank.ts` | 詳細バッジのサイトスコープ順位 |
| `src/lib/ranking/accessLikesRanking.ts` | アクセス／いいねのジャンル絞り |
| `docs/other-floor-mass-production.md` | 他フロア量産との関係 |
