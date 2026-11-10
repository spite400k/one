import type { ActressWork } from "./fetchActressWorks";

function workScore(work: ActressWork): number {
  const reviewScore =
    (work.review_average ?? 0) *
    Math.log10(Math.max(work.review_count ?? 0, 0) + 1);
  const releaseScore = work.release_date
    ? new Date(work.release_date).getTime() / 1_000_000_000_000
    : 0;
  return reviewScore * 10 + releaseScore;
}

/** レビュー評価と発売日をもとに代表作を最大 max 件選ぶ */
export function pickFeaturedWorks(works: ActressWork[], max = 3): ActressWork[] {
  if (works.length <= max) return works;
  return [...works].sort((a, b) => workScore(b) - workScore(a)).slice(0, max);
}

export function excludeFeaturedWorks(
  works: ActressWork[],
  featured: ActressWork[],
): ActressWork[] {
  const ids = new Set(featured.map((w) => w.content_id));
  return works.filter((w) => !ids.has(w.content_id));
}
