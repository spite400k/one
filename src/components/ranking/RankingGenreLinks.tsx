import Link from "next/link";
import {
  rankingAccessHref,
  rankingLikesHref,
  rankingWeeklyHref,
} from "@/lib/ranking/rankingHubLinks";
import {
  getSitePrimaryRankingFloor,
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
  const href = kind === "access" ? rankingAccessHref : rankingLikesHref;
  const descKey = kind === "access" ? "accessDesc" : "likesDesc";
  const floors = getSiteRankingDisplayFloors().filter(
    (g) => g.floor !== currentFloor,
  );
  const weekly = weeklyFloor ?? getSitePrimaryRankingFloor();

  return (
    <>
      {floors.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {floors.map((g) => (
            <Link
              key={g.floor}
              href={href(g.floor)}
              className="group rounded-xl border border-white/10 bg-neutral-900 py-2 text-center shadow transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-2 text-2xl">{g.icon}</div>
              <div className="font-semibold text-neutral-100 group-hover:text-sky-400">
                {g.title}
              </div>
              <div className="mt-1 text-sm text-neutral-400">{g[descKey]}</div>
            </Link>
          ))}
        </div>
      ) : null}

      <p className="mt-6 mb-6">
        <Link href={rankingWeeklyHref(weekly)} className="text-sky-400 hover:underline">
          週間ランキングを見る →
        </Link>
      </p>
    </>
  );
}
