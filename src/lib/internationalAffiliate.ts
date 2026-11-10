import {
  getClientCountryCode,
  isChineseRegionCountry,
} from "@/lib/geoCountry";

/**
 * 海外（主に中国語圏）向けの一般案内リンク生成。
 *
 * DMMウェブサービス利用規約（他プログラムでの収益化・取得情報の他ASP利用禁止）に合わせ、
 * ZenMarket / Play-Asia へのアフィリエイト ID 付与は行わない。
 */

export type PlayAsiaGiftPlatform = "nintendo" | "psn" | "steam" | "general";
export type ZenMarketLocale = "cn" | "tw" | "en";
export type ZenMarketStore = "rakuten" | "mercari" | "amazon" | "yshopping";

/** @deprecated アフィリエイト計測は廃止。型互換のため残す */
export type AffiliateTrackingSurface =
  | "product_detail"
  | "site_banner"
  | "product_search"
  | "guide"
  | "compact";

/** @deprecated アフィリエイト計測は廃止。型互換のため残す */
export interface AffiliateTrackingContext {
  contentId?: string;
  surface?: AffiliateTrackingSurface;
}

export type InternationalPartnerEmphasis = "zenmarket" | "playasia";

const PLAYASIA_SEARCH_BASE = "https://www.play-asia.com/search";

const PLAYASIA_GIFT_QUERIES: Record<PlayAsiaGiftPlatform, string> = {
  nintendo: "Nintendo eShop Japan gift card",
  psn: "PlayStation Store Japan gift card",
  steam: "Steam Wallet Japan",
  general: "Japan gift card",
};

export function isChineseLocale(lang?: string): boolean {
  if (!lang) return false;
  const normalized = lang.toLowerCase().replace("_", "-");
  return normalized === "zh" || normalized.startsWith("zh-");
}

export type InternationalAudienceDetectionSource =
  | "language"
  | "country"
  | "both";

export interface InternationalAudience {
  isTarget: boolean;
  countryCode: string | null;
  detectionSource: InternationalAudienceDetectionSource | null;
}

/** ブラウザ言語のみで中国語圏を判定（navigator 未使用環境では false） */
export function detectChineseLocaleByLanguage(): boolean {
  if (typeof navigator === "undefined") return false;
  const langs =
    navigator.languages?.length > 0
      ? navigator.languages
      : [navigator.language];
  return langs.some((l) => isChineseLocale(l));
}

/**
 * 中国語圏向け UI の表示判定。
 * ブラウザ言語が中国語、または国コードが CN / HK / MO / TW のいずれかで true。
 */
export function detectInternationalAudience(options?: {
  countryCode?: string | null;
}): InternationalAudience {
  const countryCode =
    options?.countryCode !== undefined
      ? (options.countryCode?.toUpperCase() ?? null)
      : getClientCountryCode();

  const byLanguage = detectChineseLocaleByLanguage();
  const byCountry = isChineseRegionCountry(countryCode);

  if (!byLanguage && !byCountry) {
    return { isTarget: false, countryCode, detectionSource: null };
  }

  const detectionSource: InternationalAudienceDetectionSource = byLanguage
    ? byCountry
      ? "both"
      : "language"
    : "country";

  return { isTarget: true, countryCode, detectionSource };
}

/** @deprecated detectInternationalAudience().isTarget を推奨 */
export function detectChineseLocale(): boolean {
  return detectInternationalAudience().isTarget;
}

export function getInternationalAudienceMeta(): InternationalAudience {
  return detectInternationalAudience();
}

export function resolveZenMarketLocale(lang?: string): ZenMarketLocale {
  const source =
    lang ??
    (typeof navigator !== "undefined" ? navigator.language : undefined) ??
    "zh-cn";
  const normalized = source.toLowerCase().replace("_", "-");
  if (normalized === "zh-tw" || normalized === "zh-hk" || normalized === "zh-mo") {
    return "tw";
  }
  if (normalized.startsWith("zh")) return "cn";
  return "en";
}

/** 検索用にタイトルを整形（長すぎる・記号だらけを軽く抑制） */
export function normalizeProductSearchQuery(title: string): string {
  return title
    .replace(/[【】\[\]()（）]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function buildFloorHaystack(service?: string, floor?: string): string {
  return `${service ?? ""} ${floor ?? ""}`.toLowerCase();
}

/** サービス・フロアから ZenMarket 内の検索ストアを推定 */
export function resolveZenMarketStore(
  service?: string,
  floor?: string,
): ZenMarketStore {
  const haystack = buildFloorHaystack(service, floor);
  if (/photo|dvd|video/.test(haystack)) return "mercari";
  if (/game/.test(haystack)) return "amazon";
  if (/comic|novel|book|ebook/.test(haystack)) return "rakuten";
  return "rakuten";
}

/**
 * フロア別のパートナー強調。
 * 物販（漫画・同人・写真集等）→ ZenMarket、動画・ゲーム → Play-Asia。
 */
export function resolveInternationalPartnerEmphasis(
  service?: string,
  floor?: string,
): InternationalPartnerEmphasis {
  const haystack = buildFloorHaystack(service, floor);
  if (/game|pcsoft|video|videoc|videoa|monthly|digital/.test(haystack)) {
    return "playasia";
  }
  return "zenmarket";
}

/** 物販向け ZenMarket カードを表示するか（動画・ゲームは Play-Asia 中心） */
export function shouldShowZenMarketCard(
  service?: string,
  floor?: string,
): boolean {
  return resolveInternationalPartnerEmphasis(service, floor) === "zenmarket";
}

/** ZenMarket 商品名検索（楽天・メルカリ等の検索結果ページ。アフィ ID なし） */
export function buildZenMarketSearchUrl(
  title: string,
  options?: {
    locale?: ZenMarketLocale;
    store?: ZenMarketStore;
    tracking?: AffiliateTrackingContext;
  },
): string {
  const loc = options?.locale ?? resolveZenMarketLocale();
  const store = options?.store ?? "rakuten";
  const params = new URLSearchParams();
  params.set("q", normalizeProductSearchQuery(title));
  return `https://zenmarket.jp/${loc}/${store}.aspx?${params.toString()}`;
}

/** ZenMarket 他店舗ポータル（商品名なしの汎用導線。アフィ ID なし） */
export function buildZenMarketPortalUrl(
  locale?: ZenMarketLocale,
  _tracking?: AffiliateTrackingContext,
): string {
  const loc = locale ?? resolveZenMarketLocale();
  return `https://zenmarket.jp/${loc}/othershops.aspx`;
}

/**
 * Play-Asia 商品名検索（アフィ ID なし）
 * 正: https://www.play-asia.com/search/keyword+here
 */
export function buildPlayAsiaSearchUrl(
  query: string,
  _tracking?: AffiliateTrackingContext,
): string {
  const q = normalizeProductSearchQuery(query);
  const slug = encodeURIComponent(q).replace(/%20/g, "+");
  return `${PLAYASIA_SEARCH_BASE}/${slug}`;
}

/** Play-Asia 日区ギフトカード検索（決済用の補助導線。アフィ ID なし） */
export function buildPlayAsiaGiftCardUrl(
  platform?: PlayAsiaGiftPlatform,
  tracking?: AffiliateTrackingContext,
): string {
  const q = PLAYASIA_GIFT_QUERIES[platform ?? "general"];
  return buildPlayAsiaSearchUrl(q, tracking);
}

export function suggestPlayAsiaPlatform(
  title?: string,
  genres?: string[],
): PlayAsiaGiftPlatform {
  const haystack = `${title ?? ""} ${(genres ?? []).join(" ")}`.toLowerCase();
  if (/nintendo|switch|任天堂|ニンテンドー/.test(haystack)) return "nintendo";
  if (/playstation|ps4|ps5|psn|プレステ/.test(haystack)) return "psn";
  if (/steam|スチーム/.test(haystack)) return "steam";
  return "general";
}

export interface InternationalAffiliateLinks {
  searchQuery: string;
  zenMarketUrl: string;
  zenMarketStore: ZenMarketStore;
  playAsiaUrl: string;
  playAsiaGiftUrl: string;
  playAsiaPlatform: PlayAsiaGiftPlatform;
  partnerEmphasis: InternationalPartnerEmphasis;
  showZenMarket: boolean;
}

/** @deprecated 商品詳細での他ASP検索誘導は規約上停止。テスト互換のため残す */
export function buildInternationalAffiliateLinks(input: {
  title: string;
  genres?: string[];
  service?: string;
  floor?: string;
  tracking?: AffiliateTrackingContext;
}): InternationalAffiliateLinks {
  const searchQuery = normalizeProductSearchQuery(input.title);
  const locale = resolveZenMarketLocale();
  const zenMarketStore = resolveZenMarketStore(input.service, input.floor);
  const playAsiaPlatform = suggestPlayAsiaPlatform(input.title, input.genres);
  const partnerEmphasis = resolveInternationalPartnerEmphasis(
    input.service,
    input.floor,
  );
  const showZenMarket = shouldShowZenMarketCard(input.service, input.floor);
  const tracking = input.tracking;

  return {
    searchQuery,
    zenMarketStore,
    partnerEmphasis,
    showZenMarket,
    zenMarketUrl: buildZenMarketSearchUrl(searchQuery, {
      locale,
      store: zenMarketStore,
      tracking,
    }),
    playAsiaUrl: buildPlayAsiaSearchUrl(searchQuery, tracking),
    playAsiaGiftUrl: buildPlayAsiaGiftCardUrl(playAsiaPlatform, tracking),
    playAsiaPlatform,
  };
}

/** @deprecated buildZenMarketSearchUrl を使用 */
export function buildZenMarketUrl(title?: string, locale?: ZenMarketLocale): string {
  if (title?.trim()) {
    return buildZenMarketSearchUrl(title, { locale });
  }
  return buildZenMarketPortalUrl(locale);
}
