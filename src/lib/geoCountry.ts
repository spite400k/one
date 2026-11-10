/** middleware が CF-IPCountry / x-vercel-ip-country から設定する Cookie 名 */
export const VISITOR_COUNTRY_COOKIE = "fp-visitor-country";

export const CHINESE_REGION_COUNTRY_CODES = ["CN", "HK", "MO", "TW"] as const;

export type ChineseRegionCountryCode =
  (typeof CHINESE_REGION_COUNTRY_CODES)[number];

const UNKNOWN_COUNTRY_CODES = new Set(["XX", "T1"]);

/**
 * Cloudflare `CF-IPCountry` または Vercel `x-vercel-ip-country` から国コードを取得。
 * Headers#get は大文字小文字を区別しない。
 */
export function resolveCountryCodeFromHeaders(headers: Headers): string | null {
  const raw =
    headers.get("cf-ipcountry") ??
    headers.get("x-vercel-ip-country") ??
    (process.env.NODE_ENV === "development"
      ? headers.get("x-dev-ip-country")
      : null);
  if (!raw) return null;

  const code = raw.trim().toUpperCase();
  if (!code || UNKNOWN_COUNTRY_CODES.has(code)) return null;
  return code;
}

export function isChineseRegionCountry(code?: string | null): boolean {
  if (!code) return false;
  return (CHINESE_REGION_COUNTRY_CODES as readonly string[]).includes(
    code.toUpperCase(),
  );
}

/** クライアント側で middleware が設定した国コード Cookie を読む */
export function getClientCountryCode(): string | null {
  if (typeof document === "undefined") return null;

  const prefix = `${VISITOR_COUNTRY_COOKIE}=`;
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(prefix)) continue;
    const value = decodeURIComponent(trimmed.slice(prefix.length));
    return value ? value.toUpperCase() : null;
  }
  return null;
}
