// src/components/Seo.tsx
"use client";

import React from "react";
import Head from "next/head";

interface SeoProps {
  title: string;
  description?: string;
  url: string;
  images?: string[];
  price?: number;
  affiliateUrl?: string;
  inStock?: boolean;
  reviewCount?: number;
  reviewAverage?: number;
  campaign?: { title: string; date_begin?: string; date_end?: string }[];
}

export default function Seo({
  title,
  description,
  url,
  images = [],
  price,
  affiliateUrl,
  inStock = true,
  reviewCount,
  reviewAverage,
  campaign = [],
}: SeoProps) {
  // JSON-LD 商品構造化データ
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    image: images,
    description,
    url,
    offers: {
      "@type": "Offer",
      url: affiliateUrl,
      price: price ?? undefined,
      priceCurrency: "JPY",
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    aggregateRating:
      reviewCount && reviewAverage
        ? {
            "@type": "AggregateRating",
            ratingValue: reviewAverage,
            reviewCount: reviewCount,
          }
        : undefined,
    event:
      campaign.length > 0
        ? campaign.map((c) => ({
            "@type": "SaleEvent",
            name: c.title,
            startDate: c.date_begin,
            endDate: c.date_end,
          }))
        : undefined,
  };

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {images[0] && <meta property="og:image" content={images[0]} />}
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary_large_image" />

      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </Head>
  );
}
