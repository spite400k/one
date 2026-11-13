// src/app/(main)/videoa/page.tsx

import type { Metadata } from "next";
import Link from "next/link";
import { fetchItemsFromDb, type FetchItemsResult } from "@/lib/fetchItemsData";
import {
  generateCollectionJsonLd,
  generateBreadcrumbJsonLd,
} from "@/lib/metadata";
import { requireFloorAllowed } from "@/lib/requireFloorAllowed";
import { buildFloorListingPageMeta } from "@/lib/seo/floorListingMeta";
import { floorRouteConfig } from "@/lib/siteRouteConfig";
import Breadcrumb from "@/components/common/Breadcrumb";
import ListingPageHero from "@/components/common/ListingPageHero";
import VideoaClient from "./VideoaClient";
import { typeMapping } from "@/lib/typeMapping";

const route = floorRouteConfig("digital_videoa");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

const pageMeta = buildFloorListingPageMeta("videoa");

export const metadata: Metadata = pageMeta.metadata;

export default async function VideoaPage() {
  requireFloorAllowed("digital_videoa");
  const data: FetchItemsResult = await fetchItemsFromDb("digital_videoa", {
    limit: 30,
  });

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "動画(AV)作品一覧", href: "/videoa" },
  ];

  const collectionJsonLd = generateCollectionJsonLd(
    typeMapping.digital_videoa.label.ja,
    typeMapping.digital_videoa.href,
    data.items || []
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  return (
    <>
      <Breadcrumb items={breadcrumbs} />

      <ListingPageHero
        h1={pageMeta.h1Text}
        detailsSummary="動画(AV)一覧ページについて"
        intro={
          <>
            <p className="mb-3 sm:text-base">
              <strong className="font-semibold">動画(AV)</strong>
              をジャンル・女優・メーカー・シリーズ別に一覧しています。巨乳、女子校生、人妻・主婦、中出しなど人気ジャンルから、初心者向けのライトな作品から濃厚な大人向けビデオまで幅広く掲載しています。
            </p>
            <p className="mb-3 sm:text-base">
              左のフィルターで絞り込み、気になる作品の詳細ページで無料サンプルを確認したうえで購入・視聴へ進めます。ジャンル別の深掘りは
              <Link href="/videoa/genre" className="text-site-accent underline hover:text-site-accent">
                動画(AV)ジャンル一覧
              </Link>
              、新着は
              <Link href="/new" className="text-site-accent underline hover:text-site-accent">
                新着一覧
              </Link>
              、人気傾向は
              <Link href="/ranking/videoa/weekly" className="text-site-accent underline hover:text-site-accent">
                週間ランキング
              </Link>
              からも探せます。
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

      <VideoaClient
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
