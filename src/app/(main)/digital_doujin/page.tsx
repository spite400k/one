// src/app/(main)/digital_doujin/page.tsx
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
import DigitalDoujinClient from "./DigitalDoujinClient";
import { typeMapping } from "@/lib/typeMapping";

const route = floorRouteConfig("doujin_digital_doujin");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

const pageMeta = buildFloorListingPageMeta("digital_doujin");

export const metadata: Metadata = pageMeta.metadata;

export default async function DigitalDoujinPage() {
  requireFloorAllowed("doujin_digital_doujin");
  const data: FetchItemsResult = await fetchItemsFromDb("doujin_digital_doujin", {
    limit: 30,
  });

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "同人作品一覧", href: "/digital_doujin" },
  ];

  const collectionJsonLd = generateCollectionJsonLd(
    typeMapping.doujin_digital_doujin.label.ja,
    typeMapping.doujin_digital_doujin.href,
    data.items || []
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  return (
    <>
      <Breadcrumb items={breadcrumbs} />

      <ListingPageHero
        h1={pageMeta.h1Text}
        detailsSummary="同人作品一覧ページについて"
        intro={
          <>
            <p className="mb-3 sm:text-base">
              <strong className="font-semibold">同人誌・電子同人</strong>
              をジャンル・サークル・シリーズ別に一覧しています。巨乳、女子校生、人妻・主婦、中出しなど人気ジャンルから、初心者向けの読みやすい作品から濃厚な大人向け作品まで幅広く掲載しています。
            </p>
            <p className="mb-3 sm:text-base">
              左のフィルターで絞り込み、気になる作品の詳細ページで無料立ち読みを確認できます。ジャンル別の深掘りは
              <Link href="/digital_doujin/genre" className="text-site-accent underline hover:text-site-accent">
                同人ジャンル一覧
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

      <DigitalDoujinClient
        initialDigitalDoujin={data.items || []}
        genres={data.genres || []}
        makers={data.makers || []}
        series={data.series || []}
        actresses={data.actresses}
        directors={data.directors}
      />
    </>
  );
}
