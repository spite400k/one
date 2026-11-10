export const DEFAULT_SITE_URL = "https://www.fanzaportal.com";

const FANZA_APEX_HOST = "fanzaportal.com";
const FANZA_WWW_ORIGIN = "https://www.fanzaportal.com";

/**
 * 本番ドメインは常に www へ寄せる。
 * NEXT_PUBLIC_SITE_URL に裸ドメインが入っていても canonical / 301 判定が壊れないようにする。
 */
export function normalizeSiteOrigin(raw: string): string {
  const trimmed = raw.trim().replace(/\/$/, "");
  if (!trimmed) return DEFAULT_SITE_URL;

  try {
    const url = new URL(trimmed);
    const host = url.host.toLowerCase();
    if (host === FANZA_APEX_HOST || host === `www.${FANZA_APEX_HOST}`) {
      return FANZA_WWW_ORIGIN;
    }
    return `${url.protocol}//${url.host}`;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

/** 正規ドメイン（www・末尾スラッシュなし） */
export function getSiteUrl(): string {
  return normalizeSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL);
}
