const ALLOWED_FLOORS = new Set([
  "videoa",
  "videoc",
  "comic",
  "photo",
  "digital_doujin",
]);

const CONTENT_ID_PATTERN = /^[a-zA-Z0-9_-]{3,50}$/;

const ALLOWED_ACCESS_TYPES = new Set([
  "display",
  "click",
  "button_click",
]);

const ALLOWED_SCREEN_IDS = new Set([
  "Home",
  "HomeHero",
  "Campaign",
  "ManualCampaign",
  "New",
  "ItemDetail",
  "ItemCard",
  "RankingItemCard",
  "FanzaButton",
  "TachiyomiButton",
  "TachiyomiOverlay",
  "TachiyomiMobile",
  "SampleImagesViewer",
  "WeeklyRankingAffiliate",
  "PurchaseStickyPrimary",
  "PurchaseStickySample",
  "ItemDetailCTABottom",
  "ItemDetailCTAMiddle",
  "ItemDetailSampleBottom",
  "ItemDetailSampleMiddle",
  "DmmPremium",
  "DmmPremiumCTAHero",
  "DmmPremiumCTAFooter",
]);

const FANZA_HOST_PATTERN =
  /^(www\.)?([a-z0-9-]+\.)?(dmm\.co\.jp|fanza\.co\.jp)$/i;

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "0.0.0.0"
  );
}

export function isValidContentId(contentId: string): boolean {
  return CONTENT_ID_PATTERN.test(contentId);
}

export function isValidFloor(floor: string): boolean {
  return ALLOWED_FLOORS.has(floor);
}

export function isValidAccessType(accessType: string): boolean {
  return ALLOWED_ACCESS_TYPES.has(accessType);
}

export function isValidScreenId(screenId: string): boolean {
  return ALLOWED_SCREEN_IDS.has(screenId);
}

/** PostgREST ilike 用の簡易サニタイズ */
export function sanitizeFilterName(name: string): string {
  return name.replace(/[%_(),.\\]/g, "").slice(0, 100);
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

export function isValidFanzaUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return FANZA_HOST_PATTERN.test(parsed.hostname);
  } catch {
    return false;
  }
}

export const MAX_SAMPLE_IMAGE_COUNT = 30;
