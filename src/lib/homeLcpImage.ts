import type { DMMItem } from "@/types/dmm";

/** トップ先頭カルーセル（動画AV）1枚目の LCP 用 URL */
export function getFirstCarouselLcpImageUrl(items: DMMItem[]): string | null {
  const first = items[0];
  if (!first) return null;

  const raw = first.image_small_url;
  let small: string | null = null;
  if (raw && raw !== "[]") {
    if (Array.isArray(raw)) small = raw[0] ?? null;
    else small = raw;
  }

  return small || first.image_large_url || null;
}
