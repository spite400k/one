import { DMMItem } from "@/types/dmm";
import { MstActress } from "@/types/mstActress";
import { getBrandOgImagePath } from "@/lib/brandImages";
import { getSiteConfig } from "@/lib/siteConfig";
import { DEFAULT_SITE_URL } from "@/lib/siteUrl";
import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;

/** 一覧・固定ページの title。主キーワードを前方に置き、ブランド名は末尾のみ */
export function formatPortalListDocumentTitle(pageTitle: string): string {
  const site = getSiteConfig();
  const branded = `${pageTitle}${site.brand.titleSuffix}`;
  if (branded.length >= 30) return branded;
  return `${pageTitle}｜人気・新着作品まとめ${site.brand.titleSuffix}`;
}

interface PageMetaOptions {
  pageTitle: string;      // ページ固有タイトル
  description?: string;   // ページ固有説明（省略時は無料強調版を使用）
  path: string;           // ページ固有パス (例: "/comic")
}

/**
 * ページ共通の Metadata と H1 文字列を生成
 */
export function generatePageMeta({ pageTitle, description, path }: PageMetaOptions): {
  metadata: Metadata;
  h1Text: string;
} {
  const site = getSiteConfig();
  const metaDescription =
    description ||
    `${pageTitle}の人気作品・新着を一覧で比較。無料サンプルから気になる作品を探せます。`;

  const normalizedPath = path.replace(/\/+$/, "");
  const fullUrl = `${siteUrl}${normalizedPath}`;

  const documentTitle = formatPortalListDocumentTitle(pageTitle);
  const ogImage = `${siteUrl}${getBrandOgImagePath(site)}`;

  const metadata: Metadata = {
    title: documentTitle,
    description: metaDescription,
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: documentTitle,
      description: metaDescription,
      url: fullUrl,
      siteName: site.brand.name,
      locale: "ja_JP",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: documentTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: documentTitle,
      description: metaDescription,
      images: [ogImage],
    },
  };

  const h1Text = pageTitle;

  return { metadata, h1Text };
}


/**
 * CollectionPage + ItemList 用 JSON-LD を生成
 */
export function generateCollectionJsonLd(
  pageTitle: string,
  path: string,
  items: DMMItem[],
  sliceCount = 3
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteUrl}${path}`,
    url: `${siteUrl}${path}`,
    name: formatPortalListDocumentTitle(pageTitle),
    description: `${pageTitle}を一覧表示。ジャンル・メーカー・シリーズ・女優・監督別に絞り込み可能。`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: (items || []).slice(0, sliceCount).map((item: DMMItem, index: number) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}${path}/${item.content_id}`,
        name: item.title,
      })),
    },
    publisher: {
      "@type": "Organization",
      name: getSiteConfig().brand.name,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}${getSiteConfig().brand.iconPath}`,
      },
    },
  };
}


/**
 * CollectionPage + ItemList 用 JSON-LD を生成
 */
export function generateCollectionActressJsonLd(
  pageTitle: string,
  path: string,
  items: MstActress[],
  sliceCount = 3
) {
  const safePath = path.startsWith("/") ? path : `/${path}`;
  const normalizedPath = safePath.replace(/\/+$/, "");
  const fullUrl = `${siteUrl}${normalizedPath}`;  
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": fullUrl,
    url: fullUrl,
    name: formatPortalListDocumentTitle(pageTitle),
    description: `${pageTitle}を一覧表示。ジャンル・メーカー・シリーズ・女優・監督別に絞り込み可能。`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: (items || []).slice(0, sliceCount).map((item: MstActress, index: number) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}${path}/${item.actress_id}`,
        name: item.name,
      })),
    },
    publisher: {
      "@type": "Organization",
      name: getSiteConfig().brand.name,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}${getSiteConfig().brand.iconPath}`,
      },
    },
  };
}

/**
 * Breadcrumb JSON-LD を生成
 */
export function generateBreadcrumbJsonLd(
  breadcrumbs: { label: string; href?: string }[]
) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.fanzaportal.com";

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((bc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: bc.label,
      ...(bc.href ? { item: bc.href.startsWith("http") ? bc.href : `${siteUrl}${bc.href}` } : {}),
    })),
  };
}
