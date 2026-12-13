# 検討事項: ジャンル別作品ランキングへの主軸移行

記録日: 2026-11-14  
更新: 2026-11-23  
ステータス: follow-up 1–3 実装済み

## 結論（スコープ）

**全サイト一律ジャンル軸にはしない。**  
`filters.defaultGenreNames` があるサイトは **ジャンル軸**（ジャンル内再採番を正）、空のサイトは **フロア軸**（従来どおり）。

特化サイト専用分岐は書かない。`shouldFilterRankingByGenre` / `getRankingAxis()` が契約。

## 順位の定義

| 軸 | 条件 | 正とする順位 |
|----|------|----------------|
| genre | `defaultGenreNames.length > 0` | `genre_id`（または名前フォールバック）で絞り **1..n 再採番** |
| floor | 空 | DB / RPC のフロア生順位 |

バッジ・ホーム棚・ハブ・`/api/weekly-ranking` も同じ契約に揃える。

フロア共通の「ランキング総評」（`dmm_weekly_ranking_pages.summary`）はジャンル軸サイトでは非表示（`shouldShowWeeklyRankingSummary`）。

## URL（follow-up #3）

| 軸 | 週間 | アクセス | いいね |
|----|------|----------|--------|
| genre | `/ranking/genre/weekly` | `/ranking/genre/access` | `/ranking/genre/likes` |
| floor | `/ranking/{floor}/weekly` | `/ranking/access` 等 | `/ranking/likes` 等 |

ジャンル軸サイトでは旧 `/ranking/{floor}/...`・`/ranking/access|likes` を middleware で **301** → `/ranking/genre/...`（`resolveGenreAxisRankingPath`）。

## データ源

### 週間（follow-up #1）

1. 可能なら `dmm_weekly_genre_item_rankings`（`genre_id` マテリアライズ）を読む  
2. 無ければフロア週間 `dmm_weekly_rankings` + `genre_ids` / 名前フィルタで再採番  

バッチ: `npm run sync:genre-item-ranking`（`scripts/weeklyGenreItemRanking.js`）  
ID 解決: `resolveSiteRankingGenreIds`（`mst_genre_sort` + `defaultGenreId(s)`）

### アクセス／いいね（follow-up #2）

RPC `get_*_ranking_service_floor` / `get_*_ranking` に `p_genre_ids int[]` を渡し、DB 側で `genre_ids && p_genre_ids`。  
ID 解決できない場合のみ従来の over-fetch + 名前フィルタにフォールバック。

## 関連パス

| パス | 役割 |
|------|------|
| `src/lib/ranking/siteRankingScope.ts` | 軸・ジャンル名・canonical URL |
| `src/lib/ranking/resolveRankingGenreIds.ts` | 名前 → genre_id |
| `src/lib/ranking/filterWeeklyByGenre.ts` | 絞り＋再採番（ID / 名前） |
| `src/lib/ranking/loadSiteScopedWeeklyItems.ts` | マテリアライズ優先の週間読込 |
| `src/lib/ranking/genreItemRankingMaterialized.ts` | マテリアライズ表読込 |
| `src/lib/ranking/accessLikesRanking.ts` | アクセス／いいね（RPC ジャンル条件） |
| `src/lib/seo/genreAxisRankingRedirect.ts` | ジャンル軸 301 |
| `supabase/migrations/20261123000000_genre_axis_ranking_followups.sql` | 表 + RPC |
| `docs/ops/other-floor-mass-production.md` | 他フロア量産との関係 |
