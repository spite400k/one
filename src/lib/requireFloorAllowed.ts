import { notFound } from "next/navigation";
import { getSiteConfig, isFloorAllowed } from "@/lib/siteConfig";

/**
 * サイト設定で無効なフロアは 404 にする。
 * fetchItemsFromDb の throw と違い、静的生成時でもビルドを落とさない。
 */
export function requireFloorAllowed(floorKey: string): void {
  if (!isFloorAllowed(floorKey, getSiteConfig())) {
    notFound();
  }
}

/** 女優ハブ無効サイトでは /actress 系を 404 にする */
export function requireActressHub(): void {
  if (!getSiteConfig().features.showActressHub) {
    notFound();
  }
}
