import { getSiteConfig } from "@/lib/siteConfig";

/** 旧ポータル向け最終フォールバック（sites に siteUrl が無いときのみ） */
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

function readConfiguredSiteUrl(): string | undefined {
  try {
    return getSiteConfig().seo?.siteUrl?.trim() || undefined;
  } catch {
    return undefined;
  }
}

/** 旧ポータル URL が env に残っているか（量産サイトでは seo.siteUrl を優先する） */
function isLegacyPortalOrigin(origin: string): boolean {
  return (
    origin === DEFAULT_SITE_URL ||
    origin === "https://fanzaportal.com" ||
    origin === "http://www.fanzaportal.com" ||
    origin === "http://fanzaportal.com"
  );
}

/**
 * 正規ドメイン（www・末尾スラッシュなし）。
 * 優先順: NEXT_PUBLIC_SITE_URL（旧 fanzaportal を除く）→ sites/<id>.json seo.siteUrl → DEFAULT
 */
export function getSiteUrl(): string {
  const fromConfig = readConfiguredSiteUrl();
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (fromEnv) {
    const normalized = normalizeSiteOrigin(fromEnv);
    if (fromConfig && isLegacyPortalOrigin(normalized)) {
      return normalizeSiteOrigin(fromConfig);
    }
    return normalized;
  }

  if (fromConfig) return normalizeSiteOrigin(fromConfig);
  return DEFAULT_SITE_URL;
}
