/**
 * デプロイ環境ごとの DMM アフィリエイト ID から購入リンクを生成する。
 *
 * 環境変数:
 * - NEXT_PUBLIC_DMM_AFFILIATE_ID: クライアント向け CTA 用（優先）
 * - DMM_AFFILIATE_ID: サーバー用フォールバック
 */

export type AffiliateUrlFields = {
  item_url?: string;
  affiliate_url?: string;
  tachiyomi_affiliate_url?: string;
};

const FANZA_AFFILIATE_BASE = "https://al.fanza.co.jp/";

export function resolveDmmAffiliateId(): string | null {
  const id =
    process.env.NEXT_PUBLIC_DMM_AFFILIATE_ID?.trim() ||
    process.env.DMM_AFFILIATE_ID?.trim();
  return id || null;
}

export function buildDmmAffiliateUrl(
  itemUrl: string,
  affiliateId?: string,
): string | null {
  const id = affiliateId ?? resolveDmmAffiliateId();
  const trimmed = itemUrl.trim();
  if (!id || !trimmed) return null;

  const params = new URLSearchParams();
  params.set("lurl", trimmed);
  params.set("af_id", id);
  return `${FANZA_AFFILIATE_BASE}?${params.toString()}`;
}

export function replaceAffiliateIdInUrl(
  url: string,
  affiliateId?: string,
): string | null {
  const id = affiliateId ?? resolveDmmAffiliateId();
  const trimmed = url.trim();
  if (!id || !trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.searchParams.has("af_id")) {
      parsed.searchParams.set("af_id", id);
      return parsed.toString();
    }
    if (parsed.searchParams.has("affiliate_id")) {
      parsed.searchParams.set("affiliate_id", id);
      return parsed.toString();
    }
    return buildDmmAffiliateUrl(trimmed, id);
  } catch {
    return null;
  }
}

export function resolveAffiliateUrl(item: AffiliateUrlFields): string {
  const fromItemUrl = item.item_url
    ? buildDmmAffiliateUrl(item.item_url)
    : null;
  if (fromItemUrl) return fromItemUrl;

  if (item.affiliate_url) {
    return replaceAffiliateIdInUrl(item.affiliate_url) ?? item.affiliate_url;
  }

  return "";
}

function resolveTachiyomiAffiliateUrl(
  tachiyomiAffiliateUrl?: string,
): string | undefined {
  if (!tachiyomiAffiliateUrl) return undefined;
  return (
    replaceAffiliateIdInUrl(tachiyomiAffiliateUrl) ?? tachiyomiAffiliateUrl
  );
}

export function withAffiliateUrls<T extends AffiliateUrlFields>(item: T): T {
  return {
    ...item,
    affiliate_url: resolveAffiliateUrl(item),
    tachiyomi_affiliate_url: resolveTachiyomiAffiliateUrl(
      item.tachiyomi_affiliate_url,
    ),
  };
}

export function withAffiliateUrlsList<T extends AffiliateUrlFields>(
  items: T[],
): T[] {
  return items.map(withAffiliateUrls);
}
