import type { SiteConfig } from "@/types/siteConfig";
import { isFloorAllowed } from "@/lib/siteConfig";

export type RouteSegmentLiterals = {
  dynamic: "force-static" | "force-dynamic";
  revalidate: number | false;
};

/** 有効フロアは ISR、無効フロアは SSG スキップ（force-dynamic） */
export function floorRouteSegment(
  floorKey: string,
  site: SiteConfig,
  revalidateSeconds = 3600,
): RouteSegmentLiterals {
  if (isFloorAllowed(floorKey, site)) {
    return { dynamic: "force-static", revalidate: revalidateSeconds };
  }
  return { dynamic: "force-dynamic", revalidate: false };
}

/** 女優ハブ OFF なら SSG スキップ */
export function actressHubRouteSegment(
  site: SiteConfig,
  revalidateSeconds = 3600,
): RouteSegmentLiterals {
  if (site.features.showActressHub) {
    return { dynamic: "force-static", revalidate: revalidateSeconds };
  }
  return { dynamic: "force-dynamic", revalidate: false };
}

/** Next.js が静的解析できるリテラル export 文字列 */
export function formatRouteSegmentExports(
  segment: RouteSegmentLiterals,
): string {
  const revalidateLiteral =
    segment.revalidate === false ? "false" : String(segment.revalidate);
  return [
    `export const dynamic = "${segment.dynamic}";`,
    `export const revalidate = ${revalidateLiteral};`,
  ].join("\n");
}

export const SITE_ROUTE_SEGMENT_BEGIN = "/* SITE_ROUTE_SEGMENT_BEGIN */";
export const SITE_ROUTE_SEGMENT_END = "/* SITE_ROUTE_SEGMENT_END */";

const SEGMENT_BLOCK_RE = new RegExp(
  `${escapeRegExp(SITE_ROUTE_SEGMENT_BEGIN)}[\\s\\S]*?${escapeRegExp(SITE_ROUTE_SEGMENT_END)}`,
);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** page.tsx 内のマーカー区間をリテラル export で置換 */
export function applySiteRouteSegmentBlock(
  source: string,
  segment: RouteSegmentLiterals,
): string {
  if (!SEGMENT_BLOCK_RE.test(source)) {
    throw new Error(
      "SITE_ROUTE_SEGMENT_BEGIN/END markers not found in page source",
    );
  }
  const block = [
    SITE_ROUTE_SEGMENT_BEGIN,
    formatRouteSegmentExports(segment),
    SITE_ROUTE_SEGMENT_END,
  ].join("\n");
  return source.replace(SEGMENT_BLOCK_RE, block);
}

/** リポジトリにコミットする既定（全ページ force-static） */
export function defaultCommittedRouteSegment(
  revalidateSeconds = 3600,
): RouteSegmentLiterals {
  return { dynamic: "force-static", revalidate: revalidateSeconds };
}
