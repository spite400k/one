import type { DMMItem } from "@/types/dmm";
import { getBrandName, getSiteConfig } from "@/lib/siteConfig";

export type ProductDetailFloorPath = "videoc" | "videoa" | "comic" | "photo" | "digital_doujin";

const DEFAULT_IMAGE = "https://www.fanzaportal.com/img/FANZAPortal.webp";

export type BuildProductDetailJsonLdOptions = {
  /** 例: 「週間ランキング 12位」— 将来 DB から渡す */
  portalRankLabel?: string;
};

function parseToIsoDate(s?: string): string | null {
  if (!s) return null;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().split("T")[0];
}

function resolveProductImages(item: DMMItem): string[] {
  if (item.sample_images && item.sample_images.length > 0) {
    return item.sample_images;
  }
  if (item.image_large_url) {
    return [item.image_large_url];
  }
  return [DEFAULT_IMAGE];
}

function resolvePriceValidUntil(item: DMMItem): string {
  let campaignEndDate: string | null = null;
  if (item.campaign && item.campaign.length > 0) {
    const ends = item.campaign
      .map((c) => parseToIsoDate(c.date_end))
      .filter(Boolean) as string[];
    if (ends.length > 0) {
      campaignEndDate = ends.sort().slice(-1)[0];
    }
  }
  if (campaignEndDate) return campaignEndDate;
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split("T")[0];
}

function buildAdditionalProperty(
  item: DMMItem,
  options?: BuildProductDetailJsonLdOptions
): Record<string, unknown>[] {
  const props: Record<string, unknown>[] = [];
  const trimmedPoint = item.auto_point?.trim();
  if (trimmedPoint) {
    const value =
      trimmedPoint.length > 500 ? `${trimmedPoint.slice(0, 500)}…` : trimmedPoint;
    props.push({
      "@type": "PropertyValue",
      name: `おすすめポイント（${getBrandName()} 独自）`,
      value,
      description:
        "当サイトがレビュー・メタ情報などから抽出した注目ポイントです。販売元の公式説明とは異なる場合があります。",
    });
  }
  const rank = options?.portalRankLabel?.trim();
  if (rank) {
    props.push({
      "@type": "PropertyValue",
      name: "当サイト内ランキング",
      value: rank,
      description: "当サイト内の人気・新着などに基づく順位表現です。",
    });
  }
  return props;
}

function buildSaleEvents(
  item: DMMItem,
  siteUrl: string,
  pageUrl: string,
  images: string[]
): Record<string, unknown>[] {
  if (!item.campaign?.length) return [];
  const defaultImage = images[0] ?? DEFAULT_IMAGE;
  return item.campaign.map((c) => {
    const startDateIso = parseToIsoDate(c.date_begin);
    const endDateIso = parseToIsoDate(c.date_end) ?? startDateIso;
    return {
      "@type": "SaleEvent",
      name: c.title,
      startDate: startDateIso ?? c.date_begin,
      endDate: endDateIso ?? c.date_end,
      eventStatus: "https://schema.org/EventScheduled",
      location: {
        "@type": "Place",
        name: "オンライン配信",
        url: pageUrl,
        address: "オンライン",
      },
      organizer: {
        "@type": "Organization",
        name: getBrandName(),
        url: siteUrl,
      },
      offers: {
        "@type": "Offer",
        url: pageUrl,
        price: item.price ?? item.list_price,
        priceCurrency: "JPY",
        availability: "https://schema.org/InStock",
        validFrom: startDateIso ?? c.date_begin,
      },
      performer: {
        "@type": "PerformingGroup",
        name: "fanzaportal",
      },
      description: c.title,
      image: [item.image_large_url || item.image_small_url || defaultImage],
    };
  });
}

/**
 * 商品詳細用 Product JSON-LD（DMM 公式レビューは aggregateRating、独自要素は additionalProperty）
 */
export function buildProductDetailJsonLd(
  item: DMMItem,
  siteUrl: string,
  floorPath: ProductDetailFloorPath,
  descriptionText: string,
  options?: BuildProductDetailJsonLdOptions
): Record<string, unknown> {
  const pageUrl = `${siteUrl}/${floorPath}/${item.content_id}`;
  const images = resolveProductImages(item);
  const priceValidUntil = resolvePriceValidUntil(item);

  const desc =
    (descriptionText && descriptionText.trim()) ||
    item.auto_summary ||
    item.auto_comment ||
    item.title;

  const additionalProperty = buildAdditionalProperty(item, options);

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${pageUrl}#product`,
    name: item.title,
    image: images,
    description: desc,
    url: pageUrl,
    sku: item.product_id ?? item.content_id,
    offers: {
      "@type": "Offer",
      url: item.affiliate_url,
      price: item.price ?? item.list_price,
      priceCurrency: "JPY",
      availability: "https://schema.org/InStock",
      priceValidUntil,
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "JP",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: "0",
          currency: "JPY",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "d",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 3,
            unitCode: "d",
          },
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "JP",
        },
      },
    },
    brand: item.maker
      ? {
          "@type": "Brand",
          name: item.maker,
        }
      : undefined,
    publisher: {
      "@type": "Organization",
      name: getBrandName(),
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}${getSiteConfig().brand.iconPath}`,
      },
    },
  };

  if (item.review_count != null && item.review_average != null) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: item.review_average,
      reviewCount: item.review_count,
    };
  }

  if (additionalProperty.length > 0) {
    jsonLd.additionalProperty = additionalProperty;
  }

  const events = buildSaleEvents(item, siteUrl, pageUrl, images);
  if (events.length > 0) {
    jsonLd.event = events;
  }

  return jsonLd;
}
