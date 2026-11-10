import type { DMMActress } from "@/types/dmmActress";
import type { ActressWork } from "@/lib/actress/fetchActressWorks";
import { isThinActressPage } from "@/lib/actress/isThinActressPage";
import { isIndexablePublicPath } from "@/lib/seo/indexablePaths";

/**
 * 女優詳細の index 可否。
 * sitemap allowlist に載っていても、実行時に薄いページなら noindex
 * （古くなった allowlist や GSC 拒否済みURLのクロール浪費を抑える）。
 */
export function resolveActressIndexable(
  actressId: string | number,
  actress: DMMActress,
  works: ActressWork[],
): boolean {
  if (!isIndexablePublicPath(`/actress/${actressId}`)) return false;
  return !isThinActressPage(actress, works);
}
