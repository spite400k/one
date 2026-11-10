import type { DMMItem } from "@/types/dmm";
import { getGridType, typeMapping } from "@/lib/typeMapping";
import {
  buildItemDetailDocumentTitle,
  stripItemDetailBrandSuffix,
} from "@/lib/seo/buildItemDetailDocumentTitle";

/** ページの generateMetadata と揃えるカテゴリ表記（floor からの推定） */
const FLOOR_CATEGORY_JA: Record<string, string> = {
  videoa: "動画(AV)",
  videoc: "動画(素人)",
  comic: "電子コミック",
  photo: "電子写真集",
  digital_doujin: "同人誌",
};

function resolveCategoryJa(
  item: Pick<DMMItem, "floor" | "service">,
): string {
  if (item.service && item.floor) {
    const grid = getGridType(item.service, item.floor);
    if (grid === "ebook_comic") return "電子コミック";
    if (grid === "ebook_photo") return "電子写真集";
    if (grid && grid !== "actress") {
      return typeMapping[grid].label.ja;
    }
  }
  return FLOOR_CATEGORY_JA[item.floor ?? ""] ?? "作品";
}

function resolveIncludeMaker(categoryJa: string): boolean {
  return (
    categoryJa.includes("コミック") ||
    categoryJa.includes("同人") ||
    categoryJa.includes("写真集")
  );
}

/**
 * 作品詳細の H1。
 * document title からブランド suffix を除いたコアと揃える（短縮・品番整形を共有）。
 */
export function buildItemDetailH1(
  item: Pick<
    DMMItem,
    "title" | "actress" | "maker" | "genres" | "content_id" | "product_id" | "floor" | "service"
  >,
  categoryJa?: string,
  options?: { includeMaker?: boolean },
): string {
  const category = categoryJa ?? resolveCategoryJa(item);
  const includeMaker =
    options?.includeMaker ?? resolveIncludeMaker(category);
  const documentTitle = buildItemDetailDocumentTitle(item, category, {
    includeMaker,
  });
  return stripItemDetailBrandSuffix(documentTitle) || "作品詳細";
}
