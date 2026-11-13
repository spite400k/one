import type { Metadata } from "next";
import Link from "next/link";
import { FetchItemsResult, fetchItemsFromDb } from "@/lib/fetchItemsData";
import {
  generateCollectionJsonLd,
  generateBreadcrumbJsonLd,
  generatePageMeta,
} from "@/lib/metadata";
import { requireFloorAllowed } from "@/lib/requireFloorAllowed";
import { floorRouteConfig } from "@/lib/siteRouteConfig";
import Breadcrumb from "@/components/common/Breadcrumb";
import ListingPageHero from "@/components/common/ListingPageHero";
import PhotoClient from "./PhotoClient";
import { typeMapping } from "@/lib/typeMapping";

const route = floorRouteConfig("ebook_photo");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

const pageMeta = generatePageMeta({
  pageTitle: "写真集作品一覧｜人気・新着・ジャンル別",
  path: "/photo",
  description:
    "電子写真集の人気作品・新着をジャンル・メーカー・女優別に一覧。評価や発売日を参考に次に見る作品を探し、サンプル画像や詳細へすぐ移動できます。",
});

export const metadata: Metadata = pageMeta.metadata;

export default async function PhotosPage() {
  requireFloorAllowed("ebook_photo");
  const data: FetchItemsResult = await fetchItemsFromDb("ebook_photo", { limit: 30 });

  const breadcrumbs = [
    { label: "ホーム", href: "/" },
    { label: "写真集作品一覧", href: "/photo" },
  ];

  const collectionJsonLd = generateCollectionJsonLd(
    typeMapping.ebook_photo.label.ja,
    typeMapping.ebook_photo.href,
    data.items || []
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  return (
    <>
      <Breadcrumb items={breadcrumbs} />

      <ListingPageHero
        h1={pageMeta.h1Text}
        detailsSummary="写真集一覧ページについて"
        intro={
          <>
            <p className="mb-3 sm:text-base">
              <strong className="font-semibold">電子写真集</strong>
              をジャンル・メーカー・女優別に一覧しています。グラビア、イメージ、コスプレなど人気ジャンルから、話題の新作まで幅広く掲載しています。
            </p>
            <p className="mb-3 sm:text-base">
              左のフィルターでジャンルやメーカーを絞り込み、気になる作品の詳細ページでサンプル画像やあらすじを確認したうえで、FANZA公式サイトへ進めます。ジャンル別の深掘りは
              <Link href="/photo/genre" className="text-site-accent underline hover:text-site-accent">
                写真集ジャンル一覧
              </Link>
              、新着は
              <Link href="/new" className="text-site-accent underline hover:text-site-accent">
                新着一覧
              </Link>
              、人気傾向は
              <Link href="/ranking/photo/access" className="text-site-accent underline hover:text-site-accent">
                アクセス数ランキング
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

      <PhotoClient
        initialPhotos={data.items || []}
        genres={data.genres || []}
        makers={data.makers || []}
        series={data.series || []}
        actresses={data.actresses}
        directors={data.directors}
      />
    </>
  );
}
