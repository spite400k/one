// src/app/(main)/digital_doujin/[content_id]/page.tsx
import { getDetailItemById } from "@/lib/fetchDetailItem";
import { DMMItem } from "@/types/dmm";
import ItemDetail from "@/components/ItemDetail";
import { Metadata } from "next";
import Breadcrumb from "@/components/common/Breadcrumb";
import { generateBreadcrumbItems } from "@/lib/breadcrumb";
import { notFound } from "next/navigation";
import { generateDetailDescription } from "@/lib/seo/generateDetailDescription";
import { buildMetaDescription } from "@/lib/seo/buildMetaDescription";
import { buildItemDetailDocumentTitle } from "@/lib/seo/buildItemDetailDocumentTitle";
import {
  buildProductDetailJsonLdWithRank,
  enrichMetadataWithWeeklyRank,
  getProductDetailWeeklyRank,
} from "@/lib/seo/productDetailWithWeeklyRank";
import { withProductIndexingRobots } from "@/lib/seo/withProductIndexingRobots";

export const revalidate = 3600;

interface PageProps {
  params: { content_id: string };
}

// パンくず JSON-LD 生成
function generateBreadcrumbJsonLd(item: DMMItem, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ホーム", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "同人誌作品一覧", item: `${siteUrl}/digital_doujin` },
      { "@type": "ListItem", position: 3, name: item.title },
    ],
  };
}

// generateMetadata で SEO/OGP/Twitter を生成
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { content_id } = await params;
  const item: DMMItem | null = await getDetailItemById(content_id);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.fanzaportal.com";

  if (!item) {
    notFound();
  }

  const pageUrl = `${siteUrl}/digital_doujin/${item.content_id}`;
  const images = item.sample_images && item.sample_images.length > 0 ? item.sample_images : [item.image_large_url];
  const metaDescription = buildMetaDescription(item, "同人誌");
  const documentTitle = buildItemDetailDocumentTitle(item, "同人誌", {
    includeMaker: true,
  });
  const weeklyRank = await getProductDetailWeeklyRank(item);

  return withProductIndexingRobots(
    enrichMetadataWithWeeklyRank(
      {
      title: documentTitle,
      description: metaDescription,
      alternates: {
        canonical: pageUrl,
      },
      openGraph: {
        title: documentTitle,
        description: metaDescription,
        url: pageUrl,
        type: "website",
        images: images.map((src) => ({ url: src })),
      },
      twitter: {
        card: "summary_large_image",
        title: documentTitle,
        description: metaDescription,
        images,
      },
    },
      weeklyRank,
    ),
    item,
    `/digital_doujin/${item.content_id}`,
  );
}

// ページコンポーネント
export default async function DoujinDetailPage({ params }: PageProps) {
  const { content_id } = await params;
  const item: DMMItem | null = await getDetailItemById(content_id);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.fanzaportal.com";

  if (!item) {
    notFound();
  }

  const descriptionText = generateDetailDescription(item);
  const weeklyRank = await getProductDetailWeeklyRank(item);
  const jsonLd = await buildProductDetailJsonLdWithRank(
    item,
    siteUrl,
    "digital_doujin",
    descriptionText,
    weeklyRank,
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(item, siteUrl);

  const breadcrumbs = generateBreadcrumbItems({
    pageType: "digital_doujin",
    pageLabel: "同人作品一覧",
  });
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

    // いいね状況を取得
  let likeData = { liked: false, count: 0 };

  try {
    const res = await fetch(
      `${baseUrl}/api/like/status?contentId=${content_id}`,
      { cache: "no-store" }
    );

    if (res.ok) {
      likeData = await res.json();
    }
  } catch (err) {
    console.error("Like API error:", err);
  }

  
  return (
    <>
      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      {/* パンくず表示 */}
      <Breadcrumb items={breadcrumbs.concat({ label: item.title })} />

      {/* 商品詳細 */}
      <ItemDetail 
        item={item}
        initialLiked={likeData.liked}
        initialCount={likeData.count}
        descriptionText={descriptionText}
      />
      
      <div className="w-full bg-site-surface border border-site-border py-8 mt-10 rounded-xl shadow-sm">
        <div className="max-w-[720px] mx-auto px-4">

          {/* タイトル */}
          <h2 className="text-center text-site-muted text-sm font-semibold tracking-wide mb-6">
            PR（広告）
          </h2>

          <div className="w-full flex flex-col items-center">

            {/* PC専用：640×200 */}
            <iframe
              id="onlineBannerLarge"
              className="hidden md:block rounded-xl shadow-md w-full max-w-[640px]"
              src="https://www.dmm.co.jp/live/api/-/online-banner/?af_id=adultselectl-004&size=640_200&type=avevent"
              width="640"
              height="200"
              frameBorder="0"
              scrolling="no"
            />

            {/* スマホ専用：300×250 */}
            <iframe
              id="onlineBannerSmall"
              className="block md:hidden rounded-xl shadow-md"
              src="https://www.dmm.co.jp/live/api/-/online-banner/?af_id=adultselectl-002&size=300_250&type=avevent"
              width="300"
              height="250"
              frameBorder="0"
              scrolling="no"
            />

          </div>
        </div>
      </div>

    </>
  );
}
