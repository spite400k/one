/** ジャンル軸サイトの canonical セグメント（`/ranking/genre/...`） */
export const GENRE_RANKING_SEGMENT = "genre";

/** サイト内で有効なランキング floor（typeMapping と一致） */
export const RANKING_HUB_FLOORS = [
  {
    floor: "videoa",
    icon: "🎬",
    title: "動画(AV)",
    accessDesc: "人気動画(AV)ランキング",
    likesDesc: "人気動画(AV)ランキング",
  },
  {
    floor: "videoc",
    icon: "🎥",
    title: "動画(素人)",
    accessDesc: "人気動画(素人)ランキング",
    likesDesc: "人気動画(素人)ランキング",
  },
  {
    floor: "comic",
    icon: "📚",
    title: "コミック",
    accessDesc: "人気コミックランキング",
    likesDesc: "人気漫画ランキング",
  },
  {
    floor: "photo",
    icon: "📷",
    title: "写真集",
    accessDesc: "人気写真集ランキング",
    likesDesc: "人気写真集ランキング",
  },
  {
    floor: "digital_doujin",
    icon: "📕",
    title: "同人誌",
    accessDesc: "人気同人誌ランキング",
    likesDesc: "人気同人誌ランキング",
  },
] as const;

/** 週間ランキング UI（詳細バッジ・ハブ1位/stats/注目）から除外するフロア */
export const WEEKLY_RANKING_UI_EXCLUDED_FLOORS = ["photo"] as const;

export function isWeeklyRankingUiFloor(floor: string): boolean {
  return !(WEEKLY_RANKING_UI_EXCLUDED_FLOORS as readonly string[]).includes(
    floor,
  );
}

/** ハブの週間系セクション（1位・stats・注目）用フロア一覧 */
export const RANKING_HUB_WEEKLY_UI_FLOORS = RANKING_HUB_FLOORS.filter((entry) =>
  isWeeklyRankingUiFloor(entry.floor),
);

/** ランキング UI で表示する floor（写真集除外。週間・アクセス/いいねジャンル切替共通） */
export const RANKING_HUB_DISPLAY_FLOORS = RANKING_HUB_WEEKLY_UI_FLOORS;

export type RankingHubFloor = (typeof RANKING_HUB_FLOORS)[number]["floor"];

export type RankingHrefAxis = "genre" | "floor";

export function rankingAccessHref(
  floor: string,
  axis: RankingHrefAxis = "floor",
): string {
  if (axis === "genre") return `/ranking/${GENRE_RANKING_SEGMENT}/access`;
  return `/ranking/${floor}/access`;
}

export function rankingLikesHref(
  floor: string,
  axis: RankingHrefAxis = "floor",
): string {
  if (axis === "genre") return `/ranking/${GENRE_RANKING_SEGMENT}/likes`;
  return `/ranking/${floor}/likes`;
}

/** 週間ランキングのルート URL（除外フロアは access へフォールバック） */
export function rankingWeeklyHref(
  floor: string,
  axis: RankingHrefAxis = "floor",
): string {
  if (axis === "genre") {
    if (!isWeeklyRankingUiFloor(floor)) {
      return rankingAccessHref(floor, "genre");
    }
    return `/ranking/${GENRE_RANKING_SEGMENT}/weekly`;
  }
  if (!isWeeklyRankingUiFloor(floor)) {
    return rankingAccessHref(floor);
  }
  return `/ranking/${floor}/weekly`;
}

/** `/ranking/{floor}/weekly/{slug}` or genre canonical */
export function rankingWeeklyDatedHref(
  floor: string,
  weekSlug: string,
  axis: RankingHrefAxis = "floor",
): string {
  if (axis === "genre") {
    return `/ranking/${GENRE_RANKING_SEGMENT}/weekly/${weekSlug}`;
  }
  return `/ranking/${floor}/weekly/${weekSlug}`;
}
