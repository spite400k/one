// src/app/(main)/page.tsx
import AccessLoggerDeferred from "@/components/AccessLoggerDeferred";
import { DMMItem } from "@/types/dmm";
import {
  generateBreadcrumbJsonLd,
  generateCollectionJsonLd,
} from "@/lib/metadata";
import { buildHomePageMeta } from "@/lib/seo/homePageMeta";
import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { fetchManualCampaigns } from "@/lib/fetchCampaigns";
import { fetchHomeData } from "@/lib/fetchHomeData";
import { fetchItemsFromDb } from "@/lib/fetchItemsData";
import { getLatestWeekRanking } from "@/lib/ranking";
import { applySiteWeeklyGenreFilter } from "@/lib/ranking/applySiteWeeklyGenreFilter";
import { getSitePrimaryWeeklyHref } from "@/lib/ranking/siteRankingScope";
import { getSiteConfig } from "@/lib/siteConfig";
import type { ManualCampaignRow } from "@/lib/manualCampaigns";
import DeferredViewport from "@/components/util/DeferredViewport";
import HeroSpotlight from "@/components/home/HeroSpotlight";
import HomeKeywordLinks from "@/components/home/HomeKeywordLinks";
import StoriesRow from "@/components/home/StoriesRow";
import GenreTop10Tabs from "@/components/home/GenreTop10Tabs";
import CampaignStrip from "@/components/home/CampaignStrip";
import DarkShelf from "@/components/home/DarkShelf";
import Breadcrumb from "@/components/common/Breadcrumb";
import ListingPageHero from "@/components/common/ListingPageHero";
import FloorListingClient from "@/components/listing/FloorListingClient";
import {
  buildHomeListingDetailHint,
  buildHomeListingFacetLabel,
} from "@/lib/seo/homeListingCopy";
import { typeMapping } from "@/lib/typeMapping";
import {
  fromDMMItem,
  fromWeeklyItem,
  type ShowcaseShelf,
} from "@/components/home/showcase";

/** 1時間ごとに再生成。週間ランキングは週次のため、60秒再生成は不要 */
export const revalidate = 3600;

/** TOP10 タブ・新着棚の対象フロア（マルチフロアホーム用） */
const FLOORS = [
  {
    key: "videoa",
    label: "動画(AV)",
    tabLabel: "AV",
    service: "digital",
    floor: "videoa",
    href: "/videoa",
    rankingHref: "/ranking/genre/weekly",
    emoji: "🎬",
  },
  {
    key: "videoc",
    label: "動画(素人)",
    tabLabel: "素人",
    service: "digital",
    floor: "videoc",
    href: "/videoc",
    rankingHref: "/ranking/genre/weekly",
    emoji: "🎥",
  },
  {
    key: "comic",
    label: "コミック",
    tabLabel: "コミック",
    service: "ebook",
    floor: "comic",
    href: "/comic",
    rankingHref: "/ranking/genre/weekly",
    emoji: "📘",
  },
  {
    key: "digital_doujin",
    label: "同人誌",
    tabLabel: "同人",
    service: "doujin",
    floor: "digital_doujin",
    href: "/digital_doujin",
    rankingHref: "/ranking/genre/weekly",
    emoji: "📕",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = buildHomePageMeta();
  return metadata;
}

async function GenreListingHome() {
  const site = getSiteConfig();
  const gridType = site.dmm.gridType;
  const genreLabel = site.filters.defaultGenreNames.join("・");
  const facetLabel = buildHomeListingFacetLabel(site);
  const detailHint = buildHomeListingDetailHint(site);
  const data = await fetchItemsFromDb(gridType, { limit: 30 });
  const { h1Text } = buildHomePageMeta();

  const breadcrumbs = [{ label: "ホーム", href: "/" }];
  const collectionJsonLd = generateCollectionJsonLd(
    h1Text,
    "/",
    data.items || [],
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);
  const floorHref = typeMapping[gridType].href;

  return (
    <>
      <AccessLoggerDeferred accessType="display" screenId="Home" />
      <Breadcrumb items={breadcrumbs} />
      <ListingPageHero
        h1={h1Text}
        detailsSummary={`${genreLabel}作品一覧について`}
        intro={
          <>
            <p className="mb-3 sm:text-base">
              <strong className="font-semibold">{genreLabel}</strong>
              ジャンルの作品を新着順に一覧しています。{facetLabel}
              で絞り込み、{detailHint}
            </p>
            <p className="mb-3 sm:text-base">
              同じ一覧は
              <Link
                href={floorHref}
                className="text-site-accent underline hover:text-site-accent"
              >
                {typeMapping[gridType].label.ja}フロア
              </Link>
              からも閲覧できます。人気傾向は
              <Link
                href={getSitePrimaryWeeklyHref(site)}
                className="text-site-accent underline hover:text-site-accent"
              >
                {genreLabel}週間ランキング
              </Link>
              から探せます。
            </p>
          </>
        }
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <FloorListingClient
        gridType={gridType}
        initialVideos={data.items || []}
        genres={data.genres || []}
        makers={data.makers || []}
        series={data.series || []}
        actresses={data.actresses}
        directors={data.directors}
      />
    </>
  );
}

/**
 * ページ本体
 * - homeIsListing: 固定ジャンルの作品一覧
 * - それ以外: マルチフロア TOP10 ショーケース
 */
export default async function HomePage() {
  const site = getSiteConfig();
  if (site.dmm.homeIsListing) {
    return <GenreListingHome />;
  }

  const { h1Text } = buildHomePageMeta();

  let campaigns: ManualCampaignRow[] = [];
  let homeByKey: Record<(typeof FLOORS)[number]["key"], DMMItem[]> = {
    videoa: [],
    videoc: [],
    comic: [],
    digital_doujin: [],
  };

  const [campaignsResult, homeData, ...rankings] = await Promise.all([
    fetchManualCampaigns().catch(() => [] as ManualCampaignRow[]),
    fetchHomeData().catch(() => null),
    ...FLOORS.map((f) =>
      getLatestWeekRanking(f.service, f.floor).catch(() => null)
    ),
  ]);

  campaigns = Array.isArray(campaignsResult) ? campaignsResult : [];
  if (homeData) {
    homeByKey = homeData;
  }

  const shelves: ShowcaseShelf[] = FLOORS.map((f, i) => {
    const ranking = rankings[i];
    const chartItems = applySiteWeeklyGenreFilter(ranking?.items ?? []);
    const items = chartItems.length
      ? chartItems
          .slice(0, 10)
          .map((item, idx) => fromWeeklyItem(item, f.href, idx + 1))
      : homeByKey[f.key]
          .slice(0, 10)
          .map((item, idx) => fromDMMItem(item, f.href, idx));
    return {
      key: f.key,
      label: f.tabLabel,
      rankingHref: f.rankingHref,
      floorHref: f.href,
      genreWeeklyHref: `${f.href}/genre/weekly`,
      items,
    };
  });

  const hero = shelves[0]?.items[0] ?? null;
  const lcpImageUrl = hero ? hero.imageLarge ?? hero.image : null;

  const jsonLd = [
    generateCollectionJsonLd("動画(AV)", "/videoa", homeByKey.videoa),
    generateCollectionJsonLd("動画(素人)", "/videoc", homeByKey.videoc),
    generateCollectionJsonLd("コミック", "/comic", homeByKey.comic),
    generateCollectionJsonLd("同人誌", "/digital_doujin", homeByKey.digital_doujin),
  ];

  return (
    <div className="-mx-4 w-auto min-w-0 bg-site-bg pb-8 text-site-fg md:mx-0 md:rounded-3xl md:pb-12">
      {lcpImageUrl && (
        <link rel="preload" as="image" href={lcpImageUrl} fetchPriority="high" />
      )}
      <AccessLoggerDeferred accessType="display" screenId="Home" />
      {jsonLd.map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}

      <h1 className="mb-2 px-4 pt-3 bg-gradient-to-r from-site-primary via-site-primary-hover to-amber-300 bg-clip-text text-center text-sm font-bold tracking-wide text-transparent md:text-base">
        {h1Text}
      </h1>
      <HomeKeywordLinks />

      <StoriesRow />

      <div className="mt-5 space-y-9 px-4 md:px-8">
        {hero && <HeroSpotlight item={hero} categoryLabel="AV" />}
        <GenreTop10Tabs shelves={shelves} />
        <CampaignStrip campaigns={campaigns} />
        {FLOORS.map((f) => (
          <DeferredViewport key={f.key} rootMargin="300px" minHeight="14rem">
            <DarkShelf
              title={`新着 ${f.label}`}
              emoji={f.emoji}
              moreHref={f.href}
              items={homeByKey[f.key]
                .slice(0, 12)
                .map((item, idx) => fromDMMItem(item, f.href, idx))}
            />
          </DeferredViewport>
        ))}
      </div>
    </div>
  );
}
