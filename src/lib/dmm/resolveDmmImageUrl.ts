import { getBrandPlaceholderPath } from "@/lib/brandImages";

/** @deprecated Prefer getBrandPlaceholderPath(); テスト互換のエイリアス */
export const DMM_IMAGE_PLACEHOLDER = getBrandPlaceholderPath();

/** DB 上の image_small_url / image_large_url を1本の URL に解決 */
export function parseDmmImageField(raw: unknown): string | null {
  if (raw == null || raw === "[]") return null;

  if (Array.isArray(raw)) {
    const first = raw.find((v) => typeof v === "string" && v.trim() !== "");
    return first ? normalizeDmmImageUrl(String(first)) : null;
  }

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === "[]") return null;
    return normalizeDmmImageUrl(trimmed);
  }

  return null;
}

/** DMM CDN の http を https に（mixed content 回避） */
export function normalizeDmmImageUrl(url: string): string {
  if (url.startsWith("http://")) {
    return url.replace("http://", "https://");
  }
  return url;
}

export function resolveDmmImageUrl(
  ...candidates: Array<string | null | undefined>
): string {
  for (const candidate of candidates) {
    const parsed = parseDmmImageField(candidate);
    if (parsed) return parsed;
  }
  return getBrandPlaceholderPath();
}
