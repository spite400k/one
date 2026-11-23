import type { GridType } from "@/lib/typeMapping";

export type SiteFloorKey = GridType;

export type SiteSidebarKey = "genres" | "makers" | "series" | "actresses" | "directors";

export type SiteThemeAppearance = "light" | "dark";

export interface SiteBrandConfig {
  name: string;
  shortName: string;
  logoPath: string;
  ogImagePath: string;
  /** favicon（png / ico）。layout の icons / link rel=icon で使用 */
  faviconPath: string;
  /** JSON-LD Organization.logo 等で使うアプリアイコン */
  iconPath: string;
  /** 作品・女優サムネ欠落時のプレースホルダ（約 240px） */
  placeholderPath: string;
  /** blurDataURL 用の小さいプレースホルダ（約 120px） */
  placeholderSmallPath: string;
  titleSuffix: string;
  description: string;
}

/** Per-site palette (CTA / selection / page chrome). */
export interface SiteThemeConfig {
  /** Main CTA and selected surfaces (hex) */
  primary: string;
  /** Hover / pressed CTA (hex) */
  primaryHover: string;
  /** Soft text / link accents (hex). Light サイトでは濃色を推奨 */
  accent: string;
  /** Page / shell background (hex) */
  background: string;
  /** Elevated panels (header cards, elev-1) (hex) */
  surface: string;
  /**
   * UI 明度。省略時は dark（AV シアター）。
   * videoc / comic / 同人は light を想定。
   */
  appearance?: SiteThemeAppearance;
}

export interface SiteDmmConfig {
  gridType: SiteFloorKey;
  service: string;
  floor: string;
  homeIsListing: boolean;
}

export interface SiteFiltersConfig {
  defaultGenreNames: string[];
  /** Optional FANZA genre_id (primary); ranking prefers IDs over names when set */
  defaultGenreId?: number | null;
  /** Optional extra FANZA genre_ids (OR match with defaultGenreId) */
  defaultGenreIds?: number[] | null;
  lockGenreFilter: boolean;
  sidebar: SiteSidebarKey[];
}

export interface SiteFeaturesConfig {
  floors: SiteFloorKey[];
  showActressHub: boolean;
  showMultiFloorHome: boolean;
  showGenreIndex: boolean;
}

/** Search Console / Webmaster 検証（量産サイトは GSC トークン共通） */
export interface SiteSeoConfig {
  /** 正規オリジン（末尾スラッシュなし）。sitemap / canonical のフォールバック */
  siteUrl?: string;
  googleSiteVerification?: string;
  bingSiteVerification?: string;
}

export interface SiteConfig {
  id: string;
  brand: SiteBrandConfig;
  theme: SiteThemeConfig;
  dmm: SiteDmmConfig;
  filters: SiteFiltersConfig;
  features: SiteFeaturesConfig;
  seo?: SiteSeoConfig;
}
