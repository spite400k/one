import type { Metadata } from "next";
import { productRobots } from "@/lib/seo/indexingPolicy";
import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";

/** ジャンル詳細 metadata に robots（index/noindex）を付与。sitemap 政策と同期。 */
export async function withGenreListingIndexingRobots(
  metadata: Metadata,
  pathname: string,
): Promise<Metadata> {
  return {
    ...metadata,
    robots: productRobots(isIndexablePublicPath(pathname)),
  };
}
