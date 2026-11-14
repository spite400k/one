import { getSiteConfig } from "@/lib/siteConfig";
import type { SiteConfig } from "@/types/siteConfig";

/** 作品・女優サムネ欠落時のプレースホルダ（サイト別） */
export function getBrandPlaceholderPath(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.placeholderPath;
}

/** Next/Image blurDataURL 用の小さいプレースホルダ（サイト別） */
export function getBrandPlaceholderSmallPath(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.placeholderSmallPath;
}

/** favicon / apple-touch 等（サイト別） */
export function getBrandFaviconPath(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.faviconPath;
}

/** JSON-LD 等のアプリアイコン（サイト別） */
export function getBrandIconPath(
  config: SiteConfig = getSiteConfig(),
): string {
  return config.brand.iconPath;
}
