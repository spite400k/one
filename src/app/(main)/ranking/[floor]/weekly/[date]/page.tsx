// app/(main)/ranking/[service]/[floor]/weekly/[date]/page.tsx

import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getGridType,
  getServiceFloorFromSegment,
  isProductRankingFloor,
  typeMapping,
} from "@/lib/typeMapping";
import { isWeeklyRankingUiFloor } from "@/lib/ranking/rankingHubLinks";
import {
  getRankingChartLabel,
  isRankingFloorAllowed,
  shouldShowWeeklyRankingSummary,
} from "@/lib/ranking/siteRankingScope";
import { applySiteWeeklyGenreFilter } from "@/lib/ranking/applySiteWeeklyGenreFilter";
import {
  formatWeeklyRankingLabel,
  formatWeeklyRankingTitle,
} from "@/lib/formatWeeklyRankingLabel";
import {
  parseDate,
  getWeeklyRankingByDate,
  buildItemListJsonLd,
  getWeekList,
} from "@/lib/ranking";
import {
  resolveWeeklyNavDates,
  WEEKLY_NAV_WEEK_LIST_LIMIT,
} from "@/lib/ranking/weeklyNav";
import WeeklyRankingWeekNav from "@/components/ranking/WeeklyRankingWeekNav";
import { getSiteUrl } from "@/lib/siteUrl";
import WeeklyRankingVisualSection from "@/components/ranking/WeeklyRankingVisualSection";
import WeeklyRankingStatsDashboard from "@/components/ranking/WeeklyRankingStatsDashboard";
import { WeeklyRankingSummarySection } from "@/components/ranking/WeeklyRankingPageSections";
import { loadWeeklyRankingPageExtras } from "@/lib/ranking/loadWeeklyRankingPageExtras";
import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";
import {
  isIndexableWeeklyArchive,
  productRobots,
} from "@/lib/seo/indexingPolicy";
import { buildWeeklyRankingBreadcrumbList } from "@/lib/ranking/weeklyRankingBreadcrumb";

export const revalidate = 86400;

type Props = {
  params: Promise<{ floor: string; date: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { floor: floorSegment, date } = await params;
  if (!isProductRankingFloor(floorSegment)) return {};
  if (!isRankingFloorAllowed(floorSegment)) return {};
  if (!isWeeklyRankingUiFloor(floorSegment)) {
    return { robots: { index: false, follow: false } };
  }
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) return {};
  const { service, floor } = resolved;

  const parsed = parseDate(date);
  if (!parsed) return {};

  const gridType = getGridType(service, floor);
  if (!gridType) return {};

  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const pathname = `/ranking/${floor}/weekly/${date}`;
  const indexable =
    isIndexablePublicPath(pathname) || isIndexableWeeklyArchive(date);

  return {
    title: `【最新】${label}人気ランキング（${formatWeeklyRankingLabel(parsed.year, parsed.week)}）`,
    description:
      `${label}の週間人気ランキングを掲載。` +
      `先週比・初登場・順位推移をまとめて確認でき、今週注目の作品探しや比較チェックに役立ちます。`,
    alternates: {
      canonical: `${getSiteUrl()}/ranking/${floor}/weekly/${date}`,
    },
    robots: productRobots(indexable),
  };
}

export default async function WeeklyDetailPage({ params }: Props) {
  const { floor: floorSegment, date } = await params;
  if (!isProductRankingFloor(floorSegment)) return notFound();
  if (!isRankingFloorAllowed(floorSegment)) return notFound();
  if (!isWeeklyRankingUiFloor(floorSegment)) {
    permanentRedirect(`/ranking/${floorSegment}/access`);
  }
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) return notFound();
  const { service, floor } = resolved;

  const parsed = parseDate(date);
  if (!parsed) return notFound();

  const { year, week } = parsed;

  const gridType = getGridType(service, floor);
  if (!gridType) return notFound();

  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const siteUrl = getSiteUrl();

  const data = await getWeeklyRankingByDate(service, floor, date);
  if (!data) return notFound();

  const items = applySiteWeeklyGenreFilter(data.items);
  const { page } = data;
  const { summary, created_at } = page;
  const navWeeks = await getWeekList(service, floor, WEEKLY_NAV_WEEK_LIST_LIMIT);
  const navDates = resolveWeeklyNavDates(page, navWeeks);
  const { prevDate, nextDate } = navDates;

  const weekLabel = formatWeeklyRankingLabel(year, week);
  const pageTitle = `${weekLabel} ${label} 人気ランキングTOP${items.length || ""}`.trim();
  const jsonLd = buildItemListJsonLd(items, pageTitle, service, floor, year, week);

  const extras =
    items.length > 0
      ? await loadWeeklyRankingPageExtras(items, service, floor, prevDate)
      : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {formatWeeklyRankingTitle(year, week)}｜{label} 人気ランキングTOP
          {items.length}
        </h1>
        <Link href="/ranking" className="text-sm text-sky-400 hover:underline">
          ← ランキングトップ
        </Link>
      </div>

      <WeeklyRankingWeekNav
        floor={floor}
        weekLabel={weekLabel}
        prevDate={prevDate}
        nextDate={nextDate}
      />

      {created_at && (
        <p className="mb-6 text-sm text-neutral-400">
          最終更新日:{" "}
          {new Date(created_at).toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      )}

      {summary && shouldShowWeeklyRankingSummary() ? (
        <WeeklyRankingSummarySection summary={summary} />
      ) : null}

      {extras && <WeeklyRankingStatsDashboard stats={extras.stats} />}

      {items.length > 0 ? (
        <WeeklyRankingVisualSection
          items={items}
          gridType={gridType}
          historyByContentId={extras?.historyByContentId}
        />
      ) : (
        <p className="text-neutral-400">この週の掲載作品はありません。</p>
      )}

      <div className="mt-12 flex flex-wrap gap-4">
        <Link
          href={`/ranking/${floor}/weekly`}
          className="text-sky-400 hover:underline"
        >
          ← 最新週のランキングへ
        </Link>
        {prevDate && (
          <Link
            href={`/ranking/${floor}/weekly/${prevDate}`}
            className="text-neutral-400 hover:text-neutral-200 hover:underline"
          >
            前週を見る
          </Link>
        )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildWeeklyRankingBreadcrumbList(siteUrl, floor, label, {
              name: weekLabel,
              path: `/ranking/${floor}/weekly/${date}`,
            }),
          ),
        }}
      />
    </main>
  );
}
