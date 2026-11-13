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
import ComicClient from "./ComicClient";
import { typeMapping } from "@/lib/typeMapping";

const route = floorRouteConfig("ebook_comic");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

const pageMeta = buildFloorListingPageMeta("comic");

export const metadata: Metadata = pageMeta.metadata;

export default async function ComicsPage() {
  requireFloorAllowed("ebook_comic");
  const data: FetchItemsResult = await fetchItemsFromDb("ebook_comic", { limit: 30 });

  // 🔹 パンくず
  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "コミック作品一覧", href: "/comic" },
  ];

  // 🔹 JSON-LD CollectionPage + ItemList
  const collectionJsonLd = generateCollectionJsonLd(
    typeMapping.ebook_comic.label.ja,
    typeMapping.ebook_comic.href,
    data.items || []
  );
  // 🔹 JSON-LD パンくずリスト
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  return (
    <>
      <Breadcrumb items={breadcrumbs} />

      <ListingPageHero
        h1={pageMeta.h1Text}
        detailsSummary="コミック一覧ページについて"
        intro={
          <>
            <p className="mb-3 sm:text-base">
              <strong className="font-semibold">電子コミック</strong>
              をジャンル・メーカー・シリーズ別に一覧しています。巨乳、女子校生、人妻・主婦、NTRなど人気ジャンルから、初心者向けの読みやすい作品から濃厚な大人向けコミックまで幅広く掲載しています。
            </p>
            <p className="mb-3 sm:text-base">
              左のフィルターでジャンルやメーカーを絞り込み、気になる作品の詳細ページで無料立ち読みやあらすじを確認したうえで、FANZA公式サイトへ進めます。ジャンル別の深掘りは
              <Link href="/comic/genre" className="text-site-accent underline hover:text-site-accent">
                コミックジャンル一覧
              </Link>
              、新着は
              <Link href="/new" className="text-site-accent underline hover:text-site-accent">
                新着一覧
              </Link>
              、人気傾向は
              <Link href="/ranking/comic/weekly" className="text-site-accent underline hover:text-site-accent">
                週間ランキング
              </Link>
              からも探せます。
            </p>
          </>
        }
      />

      {/* ✅ JSON-LD（初期HTMLに直接出力） */}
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

      {/* コンテンツ */}
      <ComicClient
        initialComics={data.items || []}
        genres={data.genres || []}
        makers={data.makers || []}
        series={data.series || []}
        actresses={data.actresses}
        directors={data.directors}
      />
    </>
  );
}
