import { DEFAULT_SITE_URL, getSiteUrl } from "@/lib/siteUrl";

/** bltl / av 等、クロール・インデックス対象外とするホスト接頭辞 */
const BLOCKED_CRAWL_SUBDOMAINS = ["bltl", "www.bltl", "av", "www.av"] as const;

/** 旧ドメイン（GSC 404 の主因）。正規ホストへ 301 する */
const LEGACY_PORTAL_HOSTS = new Set(["dmmportal.jp", "www.dmmportal.jp"]);

export function normalizeHost(host: string | null | undefined): string {
  return (host ?? "").split(":")[0].toLowerCase();
}

/** dmmportal.jp → www.fanzaportal.com へ寄せる対象か */
export function shouldRedirectLegacyPortalHost(
  host: string | null | undefined,
): boolean {
  return LEGACY_PORTAL_HOSTS.has(normalizeHost(host));
}

/** NEXT_PUBLIC_SITE_URL 由来の正規ホスト（例: www.fanzaportal.com） */
export function getCanonicalHost(): string {
  try {
    return new URL(getSiteUrl()).host.toLowerCase();
  } catch {
    return new URL(DEFAULT_SITE_URL).host.toLowerCase();
  }
}

/** www を除いた apex（例: fanzaportal.com） */
export function getApexHost(canonicalHost = getCanonicalHost()): string {
  return canonicalHost.replace(/^www\./, "");
}

function blockedCrawlHosts(apexHost = getApexHost()): Set<string> {
  return new Set(
    BLOCKED_CRAWL_SUBDOMAINS.map((sub) => `${sub}.${apexHost}`),
  );
}

export function isBlockedCrawlHost(host: string | null | undefined): boolean {
  return blockedCrawlHosts().has(normalizeHost(host));
}

/** 非 www の apex を正規ホストへ寄せる */
export function shouldRedirectToCanonicalHost(
  host: string | null | undefined,
): boolean {
  if (shouldRedirectLegacyPortalHost(host)) {
    return true;
  }
  const canonical = getCanonicalHost();
  if (!canonical.startsWith("www.")) {
    return false;
  }
  return normalizeHost(host) === getApexHost(canonical);
}

export function buildCanonicalSiteUrl(pathname: string, search = ""): string {
  return `https://${getCanonicalHost()}${pathname}${search}`;
}
