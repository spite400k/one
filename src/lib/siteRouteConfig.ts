import { getSiteConfig, isFloorAllowed } from "@/lib/siteConfig";

export type SiteRouteSegmentConfig = {
  dynamic: "force-static" | "force-dynamic";
  revalidate: number | false;
};

/**
 * サイトで無効なフロアは SSG 対象外（force-dynamic）。
 * 有効フロアは従来どおり ISR（force-static + revalidate）。
 */
export function floorRouteConfig(
  floorKey: string,
  revalidateSeconds = 3600,
): SiteRouteSegmentConfig {
  if (isFloorAllowed(floorKey, getSiteConfig())) {
    return { dynamic: "force-static", revalidate: revalidateSeconds };
  }
  return { dynamic: "force-dynamic", revalidate: false };
}

/** 女優ハブ無効サイトでは /actress 系を SSG しない */
export function actressHubRouteConfig(
  revalidateSeconds = 3600,
): SiteRouteSegmentConfig {
  if (getSiteConfig().features.showActressHub) {
    return { dynamic: "force-static", revalidate: revalidateSeconds };
  }
  return { dynamic: "force-dynamic", revalidate: false };
}
