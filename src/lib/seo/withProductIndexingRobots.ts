import { productRobots } from "@/lib/seo/indexingPolicy";
import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";
import type { DMMItem } from "@/types/dmm";
import type { Metadata } from "next";

/** 商品詳細 metadata に robots（index/noindex）を付与 */
export async function withProductIndexingRobots(
  metadata: Metadata,
  item: DMMItem,
  pathname: string,
): Promise<Metadata> {
  const indexable = isIndexablePublicPath(pathname);
  return {
    ...metadata,
    robots: productRobots(indexable),
  };
}
