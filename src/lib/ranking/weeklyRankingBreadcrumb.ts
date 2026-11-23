/**
 * 週間ランキング用 BreadcrumbList。
 * `/ranking/{floor}` はルートが無いため、中間パンくずには使わない。
 */

export type WeeklyRankingBreadcrumbItem = {
  "@type": "ListItem";
  position: number;
  name: string;
  item: string;
};

export function buildWeeklyRankingBreadcrumbList(
  siteUrl: string,
  floor: string,
  floorLabel: string,
  current?: { name: string; path: string },
  /** Override weekly hub path (e.g. `/ranking/genre/weekly`) */
  weeklyPathOverride?: string,
): {
  "@context": "https://schema.org";
  "@type": "BreadcrumbList";
  itemListElement: WeeklyRankingBreadcrumbItem[];
} {
  const base = siteUrl.replace(/\/+$/, "");
  const weeklyPath = weeklyPathOverride ?? `/ranking/${floor}/weekly`;
  const items: WeeklyRankingBreadcrumbItem[] = [
    {
      "@type": "ListItem",
      position: 1,
      name: "ランキング",
      item: `${base}/ranking`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: `${floorLabel}週間`,
      item: `${base}${weeklyPath}`,
    },
  ];

  if (current && current.path !== weeklyPath) {
    items.push({
      "@type": "ListItem",
      position: 3,
      name: current.name,
      item: `${base}${current.path.startsWith("/") ? current.path : `/${current.path}`}`,
    });
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
}
