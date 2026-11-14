import { getBrandPlaceholderPath } from "@/lib/brandImages";

/** @deprecated Prefer getBrandPlaceholderPath(); テスト互換のエイリアス */
export const ACTRESS_IMAGE_PLACEHOLDER = getBrandPlaceholderPath();

/** 公開URLでは403になるS3女優画像 */
const BROKEN_S3_PATTERN =
  /^https?:\/\/fanza-images-portal\.s3(?:\.[a-z0-9-]+)?\.amazonaws\.com\/actress\/\d+\.jpg$/i;

export function isBrokenActressS3Url(url: string): boolean {
  return BROKEN_S3_PATTERN.test(url);
}

/** DMM CDN の http を https に（HTTPS ページでの mixed content 回避） */
export function normalizeActressImageUrl(
  url?: string | null,
): string | undefined {
  if (!url?.trim()) return undefined;
  if (url.startsWith("http://")) {
    return url.replace("http://", "https://");
  }
  return url;
}

/** 詳細ページの顔写真用（S3 署名付き URL を優先するプロキシ経由） */
export function resolveActressPortraitUrl(
  actressId?: number | string,
  fallback?: string | null,
): string {
  if (actressId != null && String(actressId).trim() !== "") {
    return `/api/dmm/actress/${actressId}/image`;
  }
  return normalizeActressImageUrl(fallback) || getBrandPlaceholderPath();
}

export function resolveActressImageUrl(
  url: string | null | undefined,
  actressId?: number | string,
): string {
  const normalized = normalizeActressImageUrl(url);

  if (normalized && !isBrokenActressS3Url(normalized)) {
    return normalized;
  }

  if (actressId != null && String(actressId).trim() !== "") {
    return `/api/dmm/actress/${actressId}/image`;
  }

  return getBrandPlaceholderPath();
}
