import { getBrandPlaceholderPath } from "@/lib/brandImages";
import { getLatestWeekRanking, getWeekList, getWeeklyRankingByDate } from "@/lib/ranking";
import { formatWeeklyRankingLabel } from "@/lib/formatWeeklyRankingLabel";
import { getServiceFloorFromSegment, getItemDetailHref } from "@/lib/typeMapping";
import {
  rankingWeeklyDatedHref,
  rankingWeeklyHref,
  type RankingHubFloor,
} from "@/lib/ranking/rankingHubLinks";
import {
  getRankingAxis,
  getRankingGenreLabel,
  getSiteRankingWeeklyUiFloors,
  type RankingHubFloorEntry,
} from "@/lib/ranking/siteRankingScope";
import { loadSiteScopedWeeklyItems } from "@/lib/ranking/loadSiteScopedWeeklyItems";
import { getSiteConfig } from "@/lib/siteConfig";
import {
  fromWeeklyItem,
  type ShowcaseItem,
} from "@/components/home/showcase";
import { computeWeeklyRankingStats } from "@/lib/ranking/weeklyRankingStats";
import {
  pickNewEntryItems,
  pickRisingItems,
} from "@/lib/ranking/weeklyRankingHighlights";
import {
  resolveWeeklyNavDates,
  toWeeklySlug,
  WEEKLY_NAV_WEEK_LIST_LIMIT,
} from "@/lib/ranking/weeklyNav";

export type RankingHubChampion = {
  floor: RankingHubFloor;
  title: string;
  icon: string;
  weeklyHref: string;
  datedWeeklyHref: string;
  floorHref: string;
  weekLabel: string | null;
  weekSlug: string | null;
  champion: ShowcaseItem | null;
};

export type RankingHubFloorStat = {
  floor: RankingHubFloor;
  title: string;
  icon: string;
  weekLabel: string | null;
  weeklyHref: string;
  newEntryCount: number;
  risingCount: number;
  throneChanged: boolean;
};

export type RankingHubHighlight = {
  floor: RankingHubFloor;
  floorTitle: string;
  icon: string;
  kind: "rising" | "new";
  rank: number;
  title: string;
  detailHref: string;
  weeklyHref: string;
  rankDiff: number | null;
};

export type RankingHubPageData = {
  champions: RankingHubChampion[];
  floorStats: RankingHubFloorStat[];
  highlights: RankingHubHighlight[];
};

function hubTitleForEntry(
  hub: RankingHubFloorEntry,
  genreLabel: string,
  singleFloor: boolean,
): string {
  if (singleFloor && genreLabel) return genreLabel;
  return hub.title;
}

export async function fetchRankingHubPageData(): Promise<RankingHubPageData> {
  const site = getSiteConfig();
  const weeklyFloors = getSiteRankingWeeklyUiFloors(site);
  const genreLabel = getRankingGenreLabel(site);
  const singleFloor = weeklyFloors.length <= 1;

  const champions: RankingHubChampion[] = [];
  const floorStats: RankingHubFloorStat[] = [];
  const risingPool: RankingHubHighlight[] = [];
  const newPool: RankingHubHighlight[] = [];

  await Promise.all(
    weeklyFloors.map(async (hub) => {
      const displayTitle = hubTitleForEntry(hub, genreLabel, singleFloor);
      const resolved = getServiceFloorFromSegment(hub.floor);
      if (!resolved) {
        champions.push(emptyChampion(hub, displayTitle));
        return;
      }

      const ranking = await getLatestWeekRanking(
        resolved.service,
        resolved.floor,
      ).catch(() => null);

      const page = ranking?.page;
      const items = await loadSiteScopedWeeklyItems(
        ranking,
        resolved.service,
        resolved.floor,
        site,
      );
      const axis = getRankingAxis(site);
      const weekSlug = page ? toWeeklySlug(page.year, page.week) : null;
      const datedWeeklyHref = weekSlug
        ? rankingWeeklyDatedHref(hub.floor, weekSlug, axis)
        : rankingWeeklyHref(hub.floor, axis);
      const weekLabel = page
        ? formatWeeklyRankingLabel(page.year, page.week)
        : null;
      const gridHref = `/${hub.floor}`;
      const top =
        items.find((i) => i.rank === 1) ?? items[0] ?? null;

      champions.push({
        floor: hub.floor as RankingHubFloor,
        title: displayTitle,
        icon: hub.icon,
        weeklyHref: rankingWeeklyHref(hub.floor, axis),
        datedWeeklyHref,
        floorHref: gridHref,
        weekLabel,
        weekSlug,
        champion: top ? fromWeeklyItem(top, gridHref, 1) : null,
      });

      if (!items.length) return;

      const navWeeks = await getWeekList(
        resolved.service,
        resolved.floor,
        WEEKLY_NAV_WEEK_LIST_LIMIT,
      );
      const navDates = page
        ? resolveWeeklyNavDates(page, navWeeks)
        : { prevDate: null, nextDate: null };

      let prevChampionId: string | null = null;
      if (navDates.prevDate) {
        const prevWeek = await getWeeklyRankingByDate(
          resolved.service,
          resolved.floor,
          navDates.prevDate,
        ).catch(() => null);
        const prevItems = await loadSiteScopedWeeklyItems(
          prevWeek,
          resolved.service,
          resolved.floor,
          site,
        );
        prevChampionId =
          prevItems.find((i) => i.rank === 1)?.content_id ?? null;
      }

      const stats = computeWeeklyRankingStats(items, prevChampionId);
      floorStats.push({
        floor: hub.floor as RankingHubFloor,
        title: displayTitle,
        icon: hub.icon,
        weekLabel,
        weeklyHref: datedWeeklyHref,
        newEntryCount: stats.newEntryCount,
        risingCount: stats.risingCount,
        throneChanged: stats.throneChanged,
      });

      const weeklyHref = datedWeeklyHref;
      for (const item of pickRisingItems(items, undefined, {
        excludeTop3: false,
      }).slice(0, 2)) {
        risingPool.push({
          floor: hub.floor as RankingHubFloor,
          floorTitle: displayTitle,
          icon: hub.icon,
          kind: "rising",
          rank: item.rank,
          title: item.title,
          detailHref:
            getItemDetailHref(resolved.service, resolved.floor, item.content_id) ??
            gridHref,
          weeklyHref,
          rankDiff: item.rank_diff,
        });
      }
      for (const item of pickNewEntryItems(items, {
        excludeTop3: false,
      }).slice(0, 2)) {
        newPool.push({
          floor: hub.floor as RankingHubFloor,
          floorTitle: displayTitle,
          icon: hub.icon,
          kind: "new",
          rank: item.rank,
          title: item.title,
          detailHref:
            getItemDetailHref(resolved.service, resolved.floor, item.content_id) ??
            gridHref,
          weeklyHref,
          rankDiff: null,
        });
      }
    }),
  );

  champions.sort(
    (a, b) =>
      weeklyFloors.findIndex((f) => f.floor === a.floor) -
      weeklyFloors.findIndex((f) => f.floor === b.floor),
  );
  floorStats.sort(
    (a, b) =>
      weeklyFloors.findIndex((f) => f.floor === a.floor) -
      weeklyFloors.findIndex((f) => f.floor === b.floor),
  );

  const highlights = [
    ...risingPool
      .sort((a, b) => (b.rankDiff ?? 0) - (a.rankDiff ?? 0))
      .slice(0, 4),
    ...newPool.sort((a, b) => a.rank - b.rank).slice(0, 4),
  ];

  return { champions, floorStats, highlights };
}

export async function fetchRankingHubChampions(): Promise<RankingHubChampion[]> {
  const data = await fetchRankingHubPageData();
  return data.champions;
}

function emptyChampion(
  hub: RankingHubFloorEntry,
  title: string,
): RankingHubChampion {
  const axis = getRankingAxis();
  return {
    floor: hub.floor as RankingHubFloor,
    title,
    icon: hub.icon,
    weeklyHref: rankingWeeklyHref(hub.floor, axis),
    datedWeeklyHref: rankingWeeklyHref(hub.floor, axis),
    floorHref: `/${hub.floor}`,
    weekLabel: null,
    weekSlug: null,
    champion: null,
  };
}

export function championImage(item: ShowcaseItem | null): string {
  if (!item) return getBrandPlaceholderPath();
  return item.imageLarge ?? item.image ?? getBrandPlaceholderPath();
}

export function buildRankingHubChampionsJsonLd(
  champions: RankingHubChampion[],
  siteUrl: string,
) {
  const listed = champions.filter((entry) => entry.champion);
  const genreLabel = getRankingGenreLabel();
  const name = genreLabel
    ? `今週の${genreLabel}週間ランキング1位`
    : "今週のジャンル別週間ランキング1位";
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: listed.length,
    itemListElement: listed.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.champion!.title,
      url: `${siteUrl}${entry.champion!.href}`,
    })),
  };
}
