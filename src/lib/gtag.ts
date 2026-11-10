// src/lib/gtag.ts
import {
  getInternationalAudienceMeta,
  type InternationalAudienceDetectionSource,
} from "@/lib/internationalAffiliate";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

function gtagReady(): boolean {
  return typeof window !== "undefined" && typeof window.gtag === "function";
}

function inferContentType(pathname: string): string {
  const match = pathname.match(/^\/([^/]+)/);
  return match?.[1] ?? "unknown";
}

/**
 * ページビュー送信（GA4対応）
 */
export const pageview = (url: string) => {
  if (!GA_ID || !gtagReady()) return;

  window.gtag("event", "page_view", {
    page_location: window.location.origin + url,
    page_path: url,
    page_title: document.title,
  });
};

/**
 * カスタムイベント送信（GA4対応）
 */
export const event = ({
  action,
  category,
  label,
  value,
}: {
  action: string;
  category?: string;
  label?: string;
  value?: number;
}) => {
  if (!GA_ID || !gtagReady()) return;

  window.gtag("event", action, {
    category,
    label,
    value,
  });
};

/** 海外向け（ZenMarket / Play-Asia）クリック計測 */
export const trackInternationalAffiliateClick = ({
  partner,
  contentId,
  title,
  country,
  audienceDetection,
}: {
  partner: "zenmarket" | "playasia";
  contentId: string;
  title: string;
  country?: string | null;
  audienceDetection?: InternationalAudienceDetectionSource | null;
}) => {
  if (!GA_ID || !gtagReady()) return;

  window.gtag("event", "international_affiliate_click", {
    partner,
    item_id: contentId,
    item_name: title,
    page_location: window.location.href,
    ...(country ? { country } : {}),
    ...(audienceDetection ? { audience_detection: audienceDetection } : {}),
  });
};

/** 国コード・判定根拠（言語 / IP）を付与してクリック計測 */
export const trackInternationalAffiliateClickWithAudience = (
  params: Omit<
    Parameters<typeof trackInternationalAffiliateClick>[0],
    "country" | "audienceDetection"
  >,
) => {
  const meta = getInternationalAudienceMeta();
  trackInternationalAffiliateClick({
    ...params,
    country: meta.countryCode,
    audienceDetection: meta.detectionSource,
  });
};

/**
 * アフィリエイトクリック計測（GA4 コンバージョンイベント）
 */
export const trackAffiliateClick = (itemTitle: string, itemId?: string) => {
  if (!GA_ID || !gtagReady()) return;

  window.gtag("event", "affiliate_click", {
    item_id: itemId || "",
    item_name: itemTitle,
    content_type: inferContentType(window.location.pathname),
    page_location: window.location.href,
  });
};

/**
 * 明示的に purchase を送信したい場合用（将来的に本当の購入連携をする時など）
 */
export const purchase = ({
  transaction_id,
  value,
  currency = "JPY",
  items,
}: {
  transaction_id: string;
  value: number;
  currency?: string;
  items: {
    item_id: string;
    item_name: string;
    price?: number;
    quantity?: number;
  }[];
}) => {
  if (!GA_ID || !gtagReady()) return;

  window.gtag("event", "purchase", {
    transaction_id,
    value,
    currency,
    items,
  });
};
