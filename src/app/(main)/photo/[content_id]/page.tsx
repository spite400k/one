// src/app/(main)/photo/[content_id]/page.tsx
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

function generateBreadcrumbJsonLd(item: DMMItem, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ホーム", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "写真集作品一覧", item: `${siteUrl}/photo` },
      { "@type": "ListItem", position: 3, name: item.title },
    ],
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { content_id } = await params;
  const item: DMMItem | null = await getDetailItemById(content_id);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.fanzaportal.com";

  if (!item) {
    notFound();
  }

  const pageUrl = `${siteUrl}/photo/${item.content_id}`;
  const images = item.sample_images && item.sample_images.length > 0 ? item.sample_images : [item.image_large_url];
  const metaDescription = buildMetaDescription(item, "写真集");
  const documentTitle = buildItemDetailDocumentTitle(item, "電子写真集", {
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
    `/photo/${item.content_id}`,
  );
}

export default async function PhotoDetailPage({ params }: PageProps) {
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
    "photo",
    descriptionText,
    weeklyRank,
  );
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(item, siteUrl);

  const breadcrumbs = generateBreadcrumbItems({
    pageType: "photo",
    pageLabel: "写真集作品一覧",
  });

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <Breadcrumb items={breadcrumbs.concat({ label: item.title })} />

      <ItemDetail
        item={item}
        initialLiked={likeData.liked}
        initialCount={likeData.count}
        descriptionText={descriptionText}
      />

      <div className="w-full bg-site-surface border border-site-border py-8 mt-10 rounded-xl shadow-sm">
        <div className="max-w-[720px] mx-auto px-4">
          <h2 className="text-center text-site-muted text-sm font-semibold tracking-wide mb-6">
            PR（広告）
          </h2>

          <div className="w-full flex flex-col items-center">
            <iframe
              id="onlineBannerLarge"
              className="hidden md:block rounded-xl shadow-md w-full max-w-[640px]"
              src="https://www.dmm.co.jp/live/api/-/online-banner/?af_id=adultselectl-004&size=640_200&type=avevent"
              width="640"
              height="200"
              frameBorder="0"
              scrolling="no"
            />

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
