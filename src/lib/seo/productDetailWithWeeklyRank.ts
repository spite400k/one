import type { Metadata } from "next";
import type { DMMItem } from "@/types/dmm";
import {
  appendWeeklyRankToMetaDescription,
  fetchRecentWeeklyRankForProduct,
  type ProductWeeklyRank,
} from "@/lib/ranking/productWeeklyRank";
import {
  buildProductDetailJsonLd,
  type ProductDetailFloorPath,
} from "@/lib/seo/buildProductDetailJsonLd";

export async function getProductDetailWeeklyRank(
  item: DMMItem,
): Promise<ProductWeeklyRank | null> {
  if (!item.service || !item.floor) return null;
  return fetchRecentWeeklyRankForProduct(
    item.content_id,
    item.service,
    item.floor,
  );
}

export async function buildProductDetailJsonLdWithRank(
  item: DMMItem,
  siteUrl: string,
  floorPath: ProductDetailFloorPath,
  descriptionText: string,
  weeklyRank?: ProductWeeklyRank | null,
) {
  const rank =
    weeklyRank === undefined ? await getProductDetailWeeklyRank(item) : weeklyRank;
  return buildProductDetailJsonLd(item, siteUrl, floorPath, descriptionText, {
    portalRankLabel: rank?.portalRankLabel,
  });
}

export function enrichMetadataWithWeeklyRank(
  metadata: Metadata,
  weeklyRank: ProductWeeklyRank | null,
): Metadata {
  const baseDescription =
    typeof metadata.description === "string" ? metadata.description : "";
  const enrichedDescription = appendWeeklyRankToMetaDescription(
    baseDescription,
    weeklyRank,
  );

  if (enrichedDescription === baseDescription) return metadata;

  return {
    ...metadata,
    description: enrichedDescription,
    openGraph: metadata.openGraph
      ? {
          ...metadata.openGraph,
          description: appendWeeklyRankToMetaDescription(
            typeof metadata.openGraph.description === "string"
              ? metadata.openGraph.description
              : baseDescription,
            weeklyRank,
          ),
        }
      : metadata.openGraph,
    twitter: metadata.twitter
      ? {
          ...metadata.twitter,
          description: appendWeeklyRankToMetaDescription(
            typeof metadata.twitter.description === "string"
              ? metadata.twitter.description
              : baseDescription,
            weeklyRank,
          ),
        }
      : metadata.twitter,
  };
}
