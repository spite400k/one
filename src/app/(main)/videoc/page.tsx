// src/app/(main)/videoc/page.tsx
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
import VideocClient from "./VideocClient";
import { typeMapping } from "@/lib/typeMapping";

const route = floorRouteConfig("digital_videoc");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

const pageMeta = buildFloorListingPageMeta("videoc");

export const metadata: Metadata = pageMeta.metadata;

export default async function VideosPage() {
  requireFloorAllowed("digital_videoc");
  const data: FetchItemsResult = await fetchItemsFromDb("digital_videoc", {
    limit: 30,
  });

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "動画(素人)作品一覧", href: "/videoc" },
  ];

  const collectionJsonLd = generateCollectionJsonLd(
    typeMapping.digital_videoc.label.ja,
    typeMapping.digital_videoc.href,
    data.items || []
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  return (
    <>
      <Breadcrumb items={breadcrumbs} />

      <ListingPageHero
        h1={pageMeta.h1Text}
        detailsSummary="動画(素人)一覧ページについて"
        intro={
          <>
            <p className="mb-3 sm:text-base">
              <strong className="font-semibold">素人動画</strong>
              をジャンル・出演者・メーカー・シリーズ別に一覧しています。巨乳、女子校生、人妻・主婦、中出しなど人気ジャンルから、初心者向けのライトな作品から濃厚な大人向けビデオまで幅広く掲載しています。
            </p>
            <p className="mb-3 sm:text-base">
              左のフィルターで絞り込み、気になる作品の詳細ページで無料サンプルを確認できます。ジャンル別の深掘りは
              <Link href="/videoc/genre" className="text-site-accent underline hover:text-site-accent">
                動画(素人)ジャンル一覧
              </Link>
              、新着は
              <Link href="/new" className="text-site-accent underline hover:text-site-accent">
                新着一覧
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

      <VideocClient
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
