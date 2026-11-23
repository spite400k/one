import Image from "next/image";
import Link from "next/link";
import { Crown, Sparkles, TrendingUp } from "lucide-react";
import {
  rankingAccessHref,
  rankingLikesHref,
  rankingWeeklyHref,
} from "@/lib/ranking/rankingHubLinks";
import {
  getRankingAxis,
  getRankingGenreLabel,
  getSiteAccessRankingHref,
  getSiteLikesRankingHref,
  getSitePrimaryRankingFloor,
  getSitePrimaryWeeklyHref,
  getSiteRankingDisplayFloors,
  isSingleFloorRankingSite,
} from "@/lib/ranking/siteRankingScope";
import { getSiteConfig } from "@/lib/siteConfig";
import {
  championImage,
  type RankingHubChampion,
  type RankingHubFloorStat,
  type RankingHubHighlight,
} from "@/lib/ranking/fetchRankingHubData";

function ChampionCard({ entry }: { entry: RankingHubChampion }) {
  const item = entry.champion;
  const src = championImage(item);

  return (
    <Link
      href={entry.datedWeeklyHref}
      className="group w-[11rem] shrink-0 snap-start sm:w-[12rem]"
    >
      <div className="overflow-hidden rounded-xl border border-site-border bg-site-surface shadow-lg ring-1 ring-site-border transition group-hover:-translate-y-0.5 group-hover:border-amber-500/30">
        <div className="relative aspect-[2/3] bg-site-hover">
          <Image
            src={src}
            alt={item?.title ?? entry.title}
            fill
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
            sizes="192px"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
          <span className="absolute left-2 top-2 rounded-lg bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-amber-950">
            {entry.icon} 1位
          </span>
          {entry.weekLabel && (
            <span className="absolute right-2 top-2 rounded bg-site-bg/80 px-1.5 py-0.5 text-[10px] text-site-fg">
              {entry.weekLabel}
            </span>
          )}
        </div>
        <div className="p-2.5">
          <p className="text-xs font-semibold text-site-accent">{entry.title}</p>
          <p className="mt-1 line-clamp-2 text-xs leading-snug text-site-fg group-hover:text-site-accent">
            {item?.title ?? "集計中"}
          </p>
        </div>
      </div>
    </Link>
  );
}

function HubFloorStatCard({ stat }: { stat: RankingHubFloorStat }) {
  const hasContent =
    stat.newEntryCount > 0 || stat.risingCount > 0 || stat.throneChanged;
  if (!hasContent) return null;

  return (
    <Link
      href={stat.weeklyHref}
      className="rounded-xl border border-site-border bg-site-surface/90 px-4 py-3 transition hover:border-sky-500/40 hover:bg-site-hover"
    >
      <p className="text-sm font-semibold text-site-fg">
        {stat.icon} {stat.title}
      </p>
      {stat.weekLabel ? (
        <p className="mt-0.5 text-[11px] text-neutral-500">{stat.weekLabel}</p>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-site-muted">
        {stat.newEntryCount > 0 ? (
          <span className="rounded-full bg-site-primary/15 px-2 py-0.5 text-site-accent">
            初登場 {stat.newEntryCount}
          </span>
        ) : null}
        {stat.risingCount > 0 ? (
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-200">
            急上昇 {stat.risingCount}
          </span>
        ) : null}
        {stat.throneChanged ? (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-200">
            王座交代
          </span>
        ) : null}
      </div>
    </Link>
  );
}

function HubHighlightCard({ item }: { item: RankingHubHighlight }) {
  return (
    <Link
      href={item.detailHref}
      className="block min-w-[14rem] shrink-0 snap-start rounded-xl border border-site-border bg-site-surface px-3 py-3 transition hover:border-site-primary/30"
    >
      <div className="mb-1 flex items-center gap-2 text-[11px]">
        <span className="font-semibold text-site-muted">
          {item.icon} {item.floorTitle}
        </span>
        {item.kind === "rising" ? (
          <span className="inline-flex items-center gap-0.5 text-emerald-300">
            <TrendingUp size={11} aria-hidden />
            +{item.rankDiff}
          </span>
        ) : (
          <span className="inline-flex items-center gap-0.5 text-site-accent">
            <Sparkles size={11} aria-hidden />
            NEW
          </span>
        )}
      </div>
      <p className="line-clamp-2 text-sm font-medium text-site-fg">{item.title}</p>
      <p className="mt-1 text-[11px] text-neutral-500">{item.rank}位</p>
    </Link>
  );
}

type Props = {
  champions: RankingHubChampion[];
  floorStats?: RankingHubFloorStat[];
  highlights?: RankingHubHighlight[];
};

export default function RankingHubContent({
  champions,
  floorStats = [],
  highlights = [],
}: Props) {
  const site = getSiteConfig();
  const displayFloors = getSiteRankingDisplayFloors(site);
  const singleFloor = isSingleFloorRankingSite(site);
  const genreLabel = getRankingGenreLabel(site);
  const primaryFloor = getSitePrimaryRankingFloor(site);
  const weeklyHref = getSitePrimaryWeeklyHref(site);
  const accessHref = getSiteAccessRankingHref(site);
  const likesHref = getSiteLikesRankingHref(site);
  const axis = getRankingAxis(site);

  const rankingTypes = [
    {
      href: accessHref,
      title: genreLabel ? `${genreLabel}アクセス` : "アクセス数",
      desc: genreLabel
        ? `${genreLabel}作品の直近7日間アクセス`
        : "直近7日間のサイト内アクセス数",
      accent: "from-sky-600/20 to-site-surface",
    },
    {
      href: likesHref,
      title: genreLabel ? `${genreLabel}いいね` : "いいね数",
      desc: genreLabel
        ? `${genreLabel}作品の直近7日間いいね`
        : "直近7日間のユーザーいいね",
      accent: "from-site-primary/20 to-site-surface",
    },
    {
      href: weeklyHref,
      title: genreLabel ? `${genreLabel}週間` : "週間人気",
      desc: genreLabel
        ? `${genreLabel}の先週比・初登場付き週次チャート`
        : "先週比・初登場付き週次チャート",
      accent: "from-amber-600/20 to-site-surface",
    },
  ] as const;

  const visibleStats = floorStats.filter(
    (stat) => stat.newEntryCount > 0 || stat.risingCount > 0 || stat.throneChanged,
  );
  const risingHighlights = highlights.filter((h) => h.kind === "rising");
  const newHighlights = highlights.filter((h) => h.kind === "new");

  const championsHeading = singleFloor
    ? genreLabel
      ? `今週の${genreLabel}1位`
      : "今週の週間1位"
    : "今週のジャンル別1位";
  const championsLead = singleFloor
    ? genreLabel
      ? `${genreLabel}ジャンル内の週間ランキング首位。タップでその週のチャートへ`
      : "週間ランキング首位。タップでその週のチャートへ"
    : "各カテゴリの週間ランキング首位。タップでその週のチャートへ";
  const statsHeading = singleFloor
    ? genreLabel
      ? `今週の${genreLabel}数字`
      : "今週の数字で見る"
    : "今週の数字で見る（フロア別）";
  const intro = genreLabel
    ? `${genreLabel}ジャンルの作品ランキング（週間・アクセス・いいね）から、今注目の作品をチェックできます。`
    : "週間人気・アクセス数・いいね数から、今注目の作品をチェックできます。";

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-2 text-2xl font-bold text-site-fg">ランキング</h1>
      <p className="mb-8 text-sm text-site-muted sm:text-base">{intro}</p>

      {champions.length > 0 && (
        <section
          aria-labelledby="hub-champions-heading"
          className="mb-12 rounded-3xl border border-amber-500/20 bg-linear-to-b from-amber-950/25 to-site-bg p-4 sm:p-6"
        >
          <h2
            id="hub-champions-heading"
            className="mb-1 flex items-center gap-2 text-lg font-bold text-site-fg"
          >
            <Crown size={20} className="text-amber-400" aria-hidden />
            {championsHeading}
          </h2>
          <p className="mb-4 text-sm text-site-muted">{championsLead}</p>
          <div className="overflow-x-auto no-scrollbar overscroll-x-contain snap-x">
            <div className="flex gap-3 pb-1">
              {champions.map((entry) => (
                <ChampionCard key={entry.floor} entry={entry} />
              ))}
            </div>
          </div>
        </section>
      )}

      {visibleStats.length > 0 && (
        <section aria-labelledby="hub-stats-heading" className="mb-12">
          <h2 id="hub-stats-heading" className="mb-4 text-lg font-bold text-site-fg">
            {statsHeading}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleStats.map((stat) => (
              <HubFloorStatCard key={stat.floor} stat={stat} />
            ))}
          </div>
        </section>
      )}

      {(risingHighlights.length > 0 || newHighlights.length > 0) && (
        <section aria-labelledby="hub-highlights-heading" className="mb-12">
          <h2 id="hub-highlights-heading" className="mb-4 text-lg font-bold text-site-fg">
            今週の注目
          </h2>
          {risingHighlights.length > 0 && (
            <div className="mb-5">
              <h3 className="mb-2 text-sm font-semibold text-emerald-300">急上昇</h3>
              <div className="overflow-x-auto no-scrollbar snap-x">
                <div className="flex gap-3 pb-1">
                  {risingHighlights.map((item) => (
                    <HubHighlightCard
                      key={`${item.floor}-r-${item.rank}-${item.title}`}
                      item={item}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          {newHighlights.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-site-accent">初登場</h3>
              <div className="overflow-x-auto no-scrollbar snap-x">
                <div className="flex gap-3 pb-1">
                  {newHighlights.map((item) => (
                    <HubHighlightCard
                      key={`${item.floor}-n-${item.rank}-${item.title}`}
                      item={item}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="hub-types-heading" className="mb-12">
        <h2 id="hub-types-heading" className="mb-4 text-lg font-bold text-site-fg">
          ランキングの種類
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {rankingTypes.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`rounded-2xl border border-site-border bg-linear-to-br ${t.accent} p-5 transition hover:-translate-y-0.5 hover:border-site-primary/30`}
            >
              <h3 className="font-bold text-site-fg">{t.title}</h3>
              <p className="mt-2 text-sm text-site-muted">{t.desc}</p>
              <span className="mt-3 inline-block text-sm font-medium text-site-accent">
                見る →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {!singleFloor && displayFloors.length > 0 ? (
        <section aria-labelledby="hub-weekly-heading" className="mb-12">
          <h2 id="hub-weekly-heading" className="mb-4 text-lg font-bold text-site-fg">
            フロア別 週間ランキング
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {displayFloors.map((g) => (
              <Link
                key={g.floor}
                href={rankingWeeklyHref(g.floor, axis)}
                className="rounded-xl border border-site-border bg-site-surface px-3 py-4 text-center transition hover:border-sky-500/40 hover:bg-site-hover"
              >
                <div className="text-2xl">{g.icon}</div>
                <div className="mt-2 text-sm font-semibold text-site-fg">{g.title}</div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="hub-access-likes-heading">
        <h2 id="hub-access-likes-heading" className="mb-4 text-lg font-bold text-site-fg">
          {singleFloor ? "7日間ランキング" : "7日間ランキング（フロア別）"}
        </h2>
        {singleFloor ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href={accessHref}
              className="rounded-xl border border-site-border bg-site-surface px-4 py-4 transition hover:border-sky-500/40 hover:bg-site-hover"
            >
              <p className="font-semibold text-sky-400">アクセス数</p>
              <p className="mt-1 text-sm text-site-muted">
                {genreLabel
                  ? `${genreLabel}作品の直近7日間アクセス`
                  : "直近7日間のアクセス"}
              </p>
            </Link>
            <Link
              href={likesHref}
              className="rounded-xl border border-site-border bg-site-surface px-4 py-4 transition hover:border-site-primary/40 hover:bg-site-hover"
            >
              <p className="font-semibold text-site-accent">いいね数</p>
              <p className="mt-1 text-sm text-site-muted">
                {genreLabel
                  ? `${genreLabel}作品の直近7日間いいね`
                  : "直近7日間のいいね"}
              </p>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-sky-400">アクセス数</h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {displayFloors.map((g) => (
                  <li key={`a-${g.floor}`}>
                    <Link
                      href={rankingAccessHref(g.floor, axis)}
                      className="block rounded-lg border border-site-border px-2 py-2 text-center text-xs text-site-muted hover:bg-site-hover"
                    >
                      {g.icon} {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-site-accent">いいね数</h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {displayFloors.map((g) => (
                  <li key={`l-${g.floor}`}>
                    <Link
                      href={rankingLikesHref(g.floor, axis)}
                      className="block rounded-lg border border-site-border px-2 py-2 text-center text-xs text-site-muted hover:bg-site-hover"
                    >
                      {g.icon} {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {site.features.showActressHub ? (
          <p className="mt-6">
            <Link href="/ranking/actress/access" className="text-sky-400 hover:underline">
              女優アクセスランキング →
            </Link>
          </p>
        ) : null}
        {singleFloor ? (
          <p className="mt-4">
            <Link
              href={rankingWeeklyHref(primaryFloor, axis)}
              className="text-sky-400 hover:underline"
            >
              {genreLabel
                ? `${genreLabel}週間ランキングを見る →`
                : "週間ランキングを見る →"}
            </Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
