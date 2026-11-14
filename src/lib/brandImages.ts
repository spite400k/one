import customLogoSiteIds from "@/lib/brandLogoCustomSites.json";
import customOgSiteIds from "@/lib/brandOgCustomSites.json";
import { getSiteConfig } from "@/lib/siteConfig";
import type { SiteConfig } from "@/types/siteConfig";

/** サイト専用ロゴ未作成時に使う汎用ヘッダーロゴ */
export const GENERIC_BRAND_LOGO_PATH = "/img/shared/logo-240.webp";

/** サイト専用 OG 未作成時に使う汎用 OGP 画像 */
export const GENERIC_BRAND_OG_PATH = "/img/shared/og-1200x630.webp";

const CUSTOM_LOGO_SITE_IDS = new Set(customLogoSiteIds as string[]);
const CUSTOM_OG_SITE_IDS = new Set(customOgSiteIds as string[]);

/** ヘッダーロゴ。専用 `public/img/<id>/logo-240.webp` が無いサイトは汎用ロゴ */
export function getBrandLogoPath(
  config: SiteConfig = getSiteConfig(),
): string {
  if (CUSTOM_LOGO_SITE_IDS.has(config.id)) {
    return config.brand.logoPath;
  }
  return GENERIC_BRAND_LOGO_PATH;
}

export function hasCustomBrandLogo(siteId: string): boolean {
  return CUSTOM_LOGO_SITE_IDS.has(siteId);
}

/** OGP 画像。専用 `public/img/<id>/og-1200x630.webp` が無いサイトは汎用 OG */
export function getBrandOgImagePath(
  config: SiteConfig = getSiteConfig(),
): string {
  if (CUSTOM_OG_SITE_IDS.has(config.id)) {
    return config.brand.ogImagePath;
  }
  return GENERIC_BRAND_OG_PATH;
}

export function hasCustomBrandOgImage(siteId: string): boolean {
  return CUSTOM_OG_SITE_IDS.has(siteId);
}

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
