/**
 * generateSiteRouteSegments が書き換える page.tsx 一覧。
 * kind: floor → floorKey / actressHub → showActressHub
 */
export const SITE_ROUTE_SEGMENT_TARGETS = [
  {
    file: "src/app/(main)/comic/page.tsx",
    kind: "floor",
    floorKey: "ebook_comic",
  },
  {
    file: "src/app/(main)/comic/genre/page.tsx",
    kind: "floor",
    floorKey: "ebook_comic",
  },
  {
    file: "src/app/(main)/comic/genre/weekly/page.tsx",
    kind: "floor",
    floorKey: "ebook_comic",
  },
  {
    file: "src/app/(main)/photo/page.tsx",
    kind: "floor",
    floorKey: "ebook_photo",
  },
  {
    file: "src/app/(main)/photo/genre/page.tsx",
    kind: "floor",
    floorKey: "ebook_photo",
  },
  {
    file: "src/app/(main)/digital_doujin/page.tsx",
    kind: "floor",
    floorKey: "doujin_digital_doujin",
  },
  {
    file: "src/app/(main)/digital_doujin/genre/page.tsx",
    kind: "floor",
    floorKey: "doujin_digital_doujin",
  },
  {
    file: "src/app/(main)/digital_doujin/genre/weekly/page.tsx",
    kind: "floor",
    floorKey: "doujin_digital_doujin",
  },
  {
    file: "src/app/(main)/videoa/page.tsx",
    kind: "floor",
    floorKey: "digital_videoa",
  },
  {
    file: "src/app/(main)/videoa/genre/page.tsx",
    kind: "floor",
    floorKey: "digital_videoa",
  },
  {
    file: "src/app/(main)/videoa/genre/weekly/page.tsx",
    kind: "floor",
    floorKey: "digital_videoa",
  },
  {
    file: "src/app/(main)/videoc/page.tsx",
    kind: "floor",
    floorKey: "digital_videoc",
  },
  {
    file: "src/app/(main)/videoc/genre/page.tsx",
    kind: "floor",
    floorKey: "digital_videoc",
  },
  {
    file: "src/app/(main)/videoc/genre/weekly/page.tsx",
    kind: "floor",
    floorKey: "digital_videoc",
  },
  {
    file: "src/app/(main)/actress/page.tsx",
    kind: "actressHub",
  },
  {
    file: "src/app/(main)/actress/kana/[row]/page.tsx",
    kind: "actressHub",
  },
  {
    file: "src/app/(main)/ranking/actress/access/page.tsx",
    kind: "actressHub",
  },
];
