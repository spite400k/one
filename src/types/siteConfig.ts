import type { GridType } from "@/lib/typeMapping";

export type SiteFloorKey = GridType;

export type SiteSidebarKey = "genres" | "makers" | "series" | "actresses" | "directors";

export interface SiteBrandConfig {
  name: string;
  shortName: string;
  logoPath: string;
  ogImagePath: string;
  titleSuffix: string;
  description: string;
}

/** Per-site accent palette (CTA / selection / links). Dark base stays shared. */
export interface SiteThemeConfig {
  /** Main CTA and selected surfaces (hex) */
  primary: string;
  /** Hover / pressed CTA (hex) */
  primaryHover: string;
  /** Soft text / link accents (hex) */
  accent: string;
}

export interface SiteDmmConfig {
  gridType: SiteFloorKey;
  service: string;
  floor: string;
  homeIsListing: boolean;
}

export interface SiteFiltersConfig {
  defaultGenreNames: string[];
  /** Optional FANZA genre_id for deep links; name filter remains primary */
  defaultGenreId?: number | null;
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
