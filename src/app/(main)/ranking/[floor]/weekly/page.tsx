// app/ranking/[floor]/weekly/page.tsx

import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";

import { getGridType, getServiceFloorFromSegment, isProductRankingFloor, typeMapping } from "@/lib/typeMapping";
import { isWeeklyRankingUiFloor } from "@/lib/ranking/rankingHubLinks";
import {
  getRankingChartLabel,
  getWeeklyRankingBasePath,
  isRankingFloorAllowed,
  shouldShowWeeklyRankingSummary,
} from "@/lib/ranking/siteRankingScope";
import { loadSiteScopedWeeklyItems } from "@/lib/ranking/loadSiteScopedWeeklyItems";
import {
  formatWeeklyRankingLabel,
  formatWeeklyRankingLabelFromSlug,
} from "@/lib/formatWeeklyRankingLabel";
import { getLatestWeekRanking, getWeekList, buildItemListJsonLd } from "@/lib/ranking";
import {
  resolveWeeklyNavDates,
  WEEKLY_NAV_WEEK_LIST_LIMIT,
} from "@/lib/ranking/weeklyNav";
import WeeklyRankingWeekNav from "@/components/ranking/WeeklyRankingWeekNav";
import WeeklyRankingVisualSection from "@/components/ranking/WeeklyRankingVisualSection";
import WeeklyRankingStatsDashboard from "@/components/ranking/WeeklyRankingStatsDashboard";
import {
  WeeklyRankingIntroSection,
  WeeklyRankingSummarySection,
} from "@/components/ranking/WeeklyRankingPageSections";
import { loadWeeklyRankingPageExtras } from "@/lib/ranking/loadWeeklyRankingPageExtras";
import { generatePageMeta } from "@/lib/metadata";
import { buildWeeklyRankingBreadcrumbList } from "@/lib/ranking/weeklyRankingBreadcrumb";
import { getSiteUrl } from "@/lib/siteUrl";

export const revalidate = 3600;

type Props = {
  params: Promise<{ floor: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { floor: floorSegment } = await params;
  if (!isProductRankingFloor(floorSegment)) return {};
  if (!isRankingFloorAllowed(floorSegment)) return {};
  if (!isWeeklyRankingUiFloor(floorSegment)) {
    return { robots: { index: false, follow: false } };
  }
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) return {};
  const gridType = getGridType(resolved.service, resolved.floor);
  if (!gridType) return {};
  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const basePath = getWeeklyRankingBasePath(floorSegment);
  return generatePageMeta({
    pageTitle: `${label}週間人気ランキング一覧・過去週からTOPを確認`,
    path: `${basePath}/weekly`,
    description:
      `${label}の週間人気ランキング一覧ページです。最新週の人気作から過去週まで辿り、順位推移や初登場作品を比較しながら今週の注目タイトルをチェックできます。`,
  }).metadata;
}

export default async function WeeklyRankingPage({ params }: Props) {
  const { floor: floorSegment } = await params;
  if (!isProductRankingFloor(floorSegment)) notFound();
  if (!isRankingFloorAllowed(floorSegment)) notFound();
  if (!isWeeklyRankingUiFloor(floorSegment)) {
    permanentRedirect(`${getWeeklyRankingBasePath(floorSegment)}/access`);
  }
  const resolved = getServiceFloorFromSegment(floorSegment);
  if (!resolved) notFound();
  const { service, floor } = resolved;

  const gridType = getGridType(service, floor);
  if (!gridType) notFound();

  const label = getRankingChartLabel(typeMapping[gridType].label.ja);
  const siteUrl = getSiteUrl();
  const basePath = getWeeklyRankingBasePath(floorSegment);
  const weeklyHubPath = `${basePath}/weekly`;

  const ranking = await getLatestWeekRanking(service, floor);
  const [recentWeeks, navWeeks] = await Promise.all([
    getWeekList(service, floor, 8),
    getWeekList(service, floor, WEEKLY_NAV_WEEK_LIST_LIMIT),
  ]);

  const page = ranking?.page;
  const items = await loadSiteScopedWeeklyItems(ranking, service, floor);
  const weekLabel = page
    ? formatWeeklyRankingLabel(page.year, page.week)
    : null;
  const navDates = page ? resolveWeeklyNavDates(page, navWeeks) : null;

  const extras =
    items.length > 0
      ? await loadWeeklyRankingPageExtras(
          items,
          service,
          floor,
          navDates?.prevDate ?? null,
        )
      : null;

  const itemListJsonLd =
    page && items.length > 0
      ? buildItemListJsonLd(
          items,
          `${weekLabel} ${label} 人気ランキングTOP${items.length}`,
          service,
          floor,
          String(page.year),
          String(page.week),
        )
      : null;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {page
            ? `${weekLabel}ランキング｜${label} 今週の人気 TOP${items.length}`
            : `${label} 週間ランキング`}
        </h1>
        <Link href="/ranking" className="text-sm text-sky-400 hover:underline">
          ← ランキングトップ
        </Link>
      </div>

      {page && weekLabel && navDates && (
        <WeeklyRankingWeekNav
          floor={floor}
          basePath={basePath}
          weekLabel={weekLabel}
          prevDate={navDates.prevDate}
          nextDate={navDates.nextDate}
        />
      )}

      <WeeklyRankingIntroSection label={label} />

      {!ranking && (
        <p className="mb-8 text-site-muted">
          まだ今週のランキングデータがありません。過去の週をご確認ください。
        </p>
      )}

      {page?.created_at && (
        <p className="mb-6 text-sm text-site-muted">
          最終更新日:{" "}
          {new Date(page.created_at).toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      )}

      {page?.summary && shouldShowWeeklyRankingSummary() ? (
        <WeeklyRankingSummarySection summary={page.summary} />
      ) : null}

      {extras && <WeeklyRankingStatsDashboard stats={extras.stats} />}

      {items.length > 0 ? (
        <WeeklyRankingVisualSection
          items={items}
          gridType={gridType}
          historyByContentId={extras?.historyByContentId}
        />
      ) : ranking ? (
        <p className="text-site-muted">この週の掲載作品はありません。</p>
      ) : null}

      {navDates?.prevDate && (
        <div className="mt-12">
          <Link
            href={`${basePath}/weekly/${navDates.prevDate}`}
            className="text-sky-400 hover:underline"
          >
            ← 前週のランキングを見る
          </Link>
        </div>
      )}

      <section className="mt-16">
        <h2 className="mb-4 text-lg font-semibold">過去のランキング</h2>
        {recentWeeks.length === 0 ? (
          <p className="text-site-muted">過去の週データはまだありません。</p>
        ) : (
          <ul className="space-y-2">
            {recentWeeks.map((week) => (
              <li key={week}>
                <Link
                  href={`${basePath}/weekly/${week}`}
                  className="text-sky-400 hover:underline"
                >
                  {formatWeeklyRankingLabelFromSlug(week) ?? week}のランキングを見る
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildWeeklyRankingBreadcrumbList(
              siteUrl,
              floor,
              label,
              undefined,
              weeklyHubPath,
            ),
          ),
        }}
      />
    </main>
  );
}
