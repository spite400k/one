// src/lib/cloudflareRequest.ts
// Cloudflare プロキシ経由リクエストの判定とクライアント IP 解決。

import { getApexHost, getCanonicalHost, normalizeHost } from "@/lib/isBlockedCrawlHost";

/** Cloudflare プロキシを通過したリクエストか（`CF-Ray` ヘッダー） */
export function isCloudflareProxiedRequest(headers: Headers): boolean {
  return Boolean(headers.get("cf-ray")?.trim());
}

/** Cloudflare / 上流プロキシから実クライアント IP を取得 */
export function resolveClientIpFromHeaders(headers: Headers): string | null {
  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || null;
}

function isBehindCloudflareEnabled(): boolean {
  const value = process.env.BEHIND_CLOUDFLARE;
  return value === "1" || value === "true";
}

/** 本番の正規ドメイン向けに Cloudflare 経由を強制するか */
export function shouldEnforceCloudflareOnly(host: string | null | undefined): boolean {
  if (!isBehindCloudflareEnabled()) return false;
  if (process.env.NODE_ENV !== "production") return false;

  const normalized = normalizeHost(host);
  if (!normalized) return false;

  const canonical = getCanonicalHost();
  const apex = getApexHost(canonical);
  return normalized === canonical || normalized === apex;
}

/**
 * Vercel 直アクセスなど Cloudflare をバイパスしたリクエストを拒否するか。
 * robots / sitemap 等の方針ファイルは検索エンジン取得のため除外。
 */
export function shouldRejectDirectOriginAccess(
  headers: Headers,
  host: string | null | undefined,
  pathname: string,
): boolean {
  if (!shouldEnforceCloudflareOnly(host)) return false;
  if (isCloudflareProxiedRequest(headers)) return false;

  const isPolicyAsset =
    pathname === "/robots.txt" ||
    pathname.startsWith("/sitemap") ||
    pathname.endsWith(".txt");

  return !isPolicyAsset;
}
