import Link from "next/link";
import {
  rankingAccessHref,
  rankingLikesHref,
  rankingWeeklyHref,
} from "@/lib/ranking/rankingHubLinks";
import {
  getRankingAxis,
  getSitePrimaryRankingFloor,
  getSitePrimaryWeeklyHref,
  getSiteRankingDisplayFloors,
} from "@/lib/ranking/siteRankingScope";

type Kind = "access" | "likes";

type Props = {
  kind: Kind;
  /** 現在表示中の floor（ジャンルボタンから除外） */
  currentFloor?: string;
  /** 週間ランキングリンク用（未指定時はサイト主フロア） */
  weeklyFloor?: string;
};

export function RankingGenreLinks({
  kind,
  currentFloor,
  weeklyFloor,
}: Props) {
  const axis = getRankingAxis();
  const href = kind === "access" ? rankingAccessHref : rankingLikesHref;
  const descKey = kind === "access" ? "accessDesc" : "likesDesc";
  const floors = getSiteRankingDisplayFloors().filter(
    (g) => g.floor !== currentFloor,
  );
  const weekly = weeklyFloor ?? getSitePrimaryRankingFloor();
  const weeklyHref =
    axis === "genre"
      ? getSitePrimaryWeeklyHref()
      : rankingWeeklyHref(weekly, axis);

  return (
    <>
      {floors.length > 0 && axis === "floor" ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {floors.map((g) => (
            <Link
              key={g.floor}
              href={href(g.floor, axis)}
              className="group rounded-xl border border-site-border bg-site-surface py-2 text-center shadow transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-2 text-2xl">{g.icon}</div>
              <div className="font-semibold text-site-fg group-hover:text-sky-400">
                {g.title}
              </div>
              <div className="mt-1 text-sm text-site-muted">{g[descKey]}</div>
            </Link>
          ))}
        </div>
      ) : null}

      <p className="mt-6 mb-6">
        <Link href={weeklyHref} className="text-sky-400 hover:underline">
          週間ランキングを見る →
        </Link>
      </p>
    </>
  );
}
