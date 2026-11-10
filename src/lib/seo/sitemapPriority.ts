/**
 * sitemap の priority / changefreq（scripts/sitemapPriority.js と同期）
 *
 * 方針: TOP・フロア・適正品質ハブ（女優・ジャンル週次・強い商品）を高くし、
 * 日付付きアーカイブや薄い静的ページは低くする。
 */

export type SitemapMeta = {
  priority: string;
  changefreq: string;
};

export const SITEMAP_TIERS = {
  home: { priority: "1.0", changefreq: "daily" },
  floorHub: { priority: "0.9", changefreq: "daily" },
  rankingHub: { priority: "0.85", changefreq: "daily" },
  genreHub: { priority: "0.8", changefreq: "weekly" },
  actressDetail: { priority: "0.7", changefreq: "weekly" },
  genreDetail: { priority: "0.65", changefreq: "weekly" },
  productStrong: { priority: "0.6", changefreq: "weekly" },
  productOther: { priority: "0.45", changefreq: "weekly" },
  datedArchive: { priority: "0.4", changefreq: "monthly" },
  staticLow: { priority: "0.3", changefreq: "monthly" },
} as const satisfies Record<string, SitemapMeta>;

const FLOOR_HUBS = new Set([
  "/videoa",
  "/videoc",
  "/comic",
  "/photo",
  "/digital_doujin",
  "/actress",
]);

const STATIC_LOW = new Set([
  "/about",
  "/campaigns",
  "/guide/international-purchase",
  "/dmm-premium",
]);

/** パス（サイト相対、先頭 /）から sitemap meta を返す */
export function sitemapMetaForPath(pathname: string): SitemapMeta {
  const path = pathname === "" ? "/" : pathname;

  if (path === "/") return SITEMAP_TIERS.home;
  if (FLOOR_HUBS.has(path)) return SITEMAP_TIERS.floorHub;
  if (path === "/ranking" || path === "/new" || path.startsWith("/ranking/")) {
    return SITEMAP_TIERS.rankingHub;
  }
  if (STATIC_LOW.has(path)) return SITEMAP_TIERS.staticLow;

  if (/\/genre\/weekly\/.+/.test(path)) return SITEMAP_TIERS.datedArchive;
  if (/^\/ranking\/[^/]+\/weekly\/.+/.test(path)) {
    return SITEMAP_TIERS.datedArchive;
  }
  if (/\/genre\/weekly$/.test(path) || /\/genre$/.test(path)) {
    return SITEMAP_TIERS.genreHub;
  }
  if (/\/genre\/\d+/.test(path)) return SITEMAP_TIERS.genreDetail;
  if (/^\/actress\/[^/]+$/.test(path)) return SITEMAP_TIERS.actressDetail;

  if (/^\/(videoa|videoc|comic|photo|digital_doujin)\/[^/]+$/.test(path)) {
    return SITEMAP_TIERS.productOther;
  }

  return { priority: "0.5", changefreq: "weekly" };
}

export function sitemapMetaForProduct(isStrong: boolean): SitemapMeta {
  return isStrong ? SITEMAP_TIERS.productStrong : SITEMAP_TIERS.productOther;
}
