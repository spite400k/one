// src/lib/typeMapping.ts
export const typeMapping: Record<
  | "digital_videoa" 
  | "digital_videoc" 
  | "ebook_comic" 
  | "ebook_photo"
  | "doujin_digital_doujin" 
  | "actress",
  { keyword:string, service: string; floor: string; label: { ja: string; en: string }; href: string }
> = {
  digital_videoa: {
    keyword: "digital_videoa",
    service: "digital",
    floor: "videoa",
    label: { ja: "動画(AV)", en: "Video" },
    href: "/videoa",
  },
  digital_videoc: {
    keyword: "digital_videoc",
    service: "digital",
    floor: "videoc",
    label: { ja: "動画(素人)", en: "Video" },
    href: "/videoc",
  },
  ebook_comic: {
    keyword: "ebook_comic",
    service: "ebook",
    floor: "comic",
    label: { ja: "コミック", en: "Comic" },
    href: "/comic",
  },
  ebook_photo: {
    keyword: "ebook_photo",
    service: "ebook",
    floor: "photo",
    label: { ja: "写真集", en: "Photo Book" },
    href: "/photo",
  },
  doujin_digital_doujin: {
    keyword: "doujin_digital_doujin",
    service: "doujin",
    floor: "digital_doujin",
    label: { ja: "同人誌", en: "Doujinshi" },
    href: "/digital_doujin",
  },
  actress: {
    keyword: "actress",
    service: "actress",
    floor: "actress",
    label: { ja: "女優", en: "actress" },
    href: "/actress",
  },
};

export type GridType = keyof typeof typeMapping;

export function getGridType(
  service: string,
  floor: string
): GridType | null {
  const entry = Object.entries(typeMapping).find(
    ([, v]) => v.service === service && v.floor === floor
  );

  return (entry ? entry[0] : null) as GridType | null;
}

/** Get (service, floor) from a single route segment (e.g. "videoa" -> { service: "digital", floor: "videoa" }). */
export function getServiceFloorFromSegment(
  segment: string
): { service: string; floor: string } | null {
  const entry = Object.values(typeMapping).find(
    (v) => v.floor === segment
  );
  return entry ? { service: entry.service, floor: entry.floor } : null;
}

/**
 * 作品ランキング（access/likes/weekly）対象のフロアか。
 * actress はプロフィール系のため除外（/ranking/actress/access は専用ページ）。
 */
export function isProductRankingFloor(segment: string): boolean {
  const resolved = getServiceFloorFromSegment(segment);
  return resolved != null && resolved.floor !== "actress";
}

/**
 * Build an absolute detail-page path for a ranking/list item.
 * Never returns a relative "undefined/..." string (which browsers resolve
 * under /ranking/* as /ranking/undefined/...).
 */
export function getItemDetailHref(
  service: string | null | undefined,
  floor: string | null | undefined,
  contentId: string | null | undefined,
): string | null {
  if (!contentId) return null;

  if (service && floor) {
    const gridType = getGridType(service, floor);
    if (gridType) {
      return `${typeMapping[gridType].href}/${contentId}`;
    }
  }

  if (floor) {
    const resolved = getServiceFloorFromSegment(floor);
    if (resolved) {
      const gridType = getGridType(resolved.service, resolved.floor);
      if (gridType) {
        return `${typeMapping[gridType].href}/${contentId}`;
      }
    }
  }

  return null;
}