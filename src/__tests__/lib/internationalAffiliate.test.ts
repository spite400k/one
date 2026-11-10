import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildInternationalAffiliateLinks,
  buildPlayAsiaGiftCardUrl,
  buildPlayAsiaSearchUrl,
  buildZenMarketPortalUrl,
  buildZenMarketSearchUrl,
  buildZenMarketUrl,
  detectChineseLocale,
  detectChineseLocaleByLanguage,
  detectInternationalAudience,
  isChineseLocale,
  normalizeProductSearchQuery,
  resolveInternationalPartnerEmphasis,
  resolveZenMarketLocale,
  resolveZenMarketStore,
  shouldShowZenMarketCard,
  suggestPlayAsiaPlatform,
} from "@/lib/internationalAffiliate";
import { VISITOR_COUNTRY_COOKIE } from "@/lib/geoCountry";

describe("internationalAffiliate", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    document.cookie = `${VISITOR_COUNTRY_COOKIE}=; Max-Age=0; path=/`;
  });

  it("isChineseLocale detects zh variants", () => {
    expect(isChineseLocale("zh")).toBe(true);
    expect(isChineseLocale("zh-CN")).toBe(true);
    expect(isChineseLocale("zh_tw")).toBe(true);
    expect(isChineseLocale("ja")).toBe(false);
    expect(isChineseLocale()).toBe(false);
  });

  it("detectChineseLocaleByLanguage uses navigator", () => {
    Object.defineProperty(globalThis, "navigator", {
      value: { language: "zh-CN", languages: ["zh-CN", "en"] },
      configurable: true,
    });
    expect(detectChineseLocaleByLanguage()).toBe(true);

    Object.defineProperty(globalThis, "navigator", {
      value: { language: "ja", languages: [] },
      configurable: true,
    });
    expect(detectChineseLocaleByLanguage()).toBe(false);
  });

  it("detectChineseLocaleByLanguage returns false without navigator", () => {
    const nav = globalThis.navigator;
    // @ts-expect-error test override
    delete globalThis.navigator;
    expect(detectChineseLocaleByLanguage()).toBe(false);
    Object.defineProperty(globalThis, "navigator", {
      value: nav,
      configurable: true,
    });
  });

  it("detectInternationalAudience matches language or country", () => {
    Object.defineProperty(globalThis, "navigator", {
      value: { language: "en-US", languages: ["en-US"] },
      configurable: true,
    });

    expect(detectInternationalAudience({ countryCode: "CN" })).toEqual({
      isTarget: true,
      countryCode: "CN",
      detectionSource: "country",
    });

    Object.defineProperty(globalThis, "navigator", {
      value: { language: "zh-CN", languages: ["zh-CN"] },
      configurable: true,
    });
    expect(detectInternationalAudience({ countryCode: "JP" })).toEqual({
      isTarget: true,
      countryCode: "JP",
      detectionSource: "language",
    });

    expect(detectInternationalAudience({ countryCode: "CN" })).toEqual({
      isTarget: true,
      countryCode: "CN",
      detectionSource: "both",
    });

    Object.defineProperty(globalThis, "navigator", {
      value: { language: "en-US", languages: ["en-US"] },
      configurable: true,
    });
    expect(detectInternationalAudience({ countryCode: "US" })).toEqual({
      isTarget: false,
      countryCode: "US",
      detectionSource: null,
    });
  });

  it("detectChineseLocale uses cookie country when language is not chinese", () => {
    Object.defineProperty(globalThis, "navigator", {
      value: { language: "en-US", languages: ["en-US"] },
      configurable: true,
    });
    document.cookie = `${VISITOR_COUNTRY_COOKIE}=HK; path=/`;
    expect(detectChineseLocale()).toBe(true);
    document.cookie = `${VISITOR_COUNTRY_COOKIE}=; Max-Age=0; path=/`;
    expect(detectChineseLocale()).toBe(false);
  });

  it("detectChineseLocale uses navigator", () => {
    Object.defineProperty(globalThis, "navigator", {
      value: { language: "zh-CN", languages: ["zh-CN", "en"] },
      configurable: true,
    });
    expect(detectChineseLocale()).toBe(true);

    Object.defineProperty(globalThis, "navigator", {
      value: { language: "ja", languages: [] },
      configurable: true,
    });
    expect(detectChineseLocale()).toBe(false);
  });

  it("detectChineseLocale returns false without navigator", () => {
    const nav = globalThis.navigator;
    // @ts-expect-error test override
    delete globalThis.navigator;
    expect(detectChineseLocale()).toBe(false);
    Object.defineProperty(globalThis, "navigator", {
      value: nav,
      configurable: true,
    });
  });

  it("resolveZenMarketLocale maps locales", () => {
    expect(resolveZenMarketLocale("zh-TW")).toBe("tw");
    expect(resolveZenMarketLocale("zh-HK")).toBe("tw");
    expect(resolveZenMarketLocale("zh-CN")).toBe("cn");
    expect(resolveZenMarketLocale("en-US")).toBe("en");
  });

  it("normalizeProductSearchQuery cleans title", () => {
    expect(normalizeProductSearchQuery("【タイトル】  テスト")).toBe("タイトル テスト");
  });

  it("resolveZenMarketStore infers store from service/floor", () => {
    expect(resolveZenMarketStore("digital", "videoa")).toBe("mercari");
    expect(resolveZenMarketStore("pcsoft", "game")).toBe("amazon");
    expect(resolveZenMarketStore("ebook", "comic")).toBe("rakuten");
    expect(resolveZenMarketStore()).toBe("rakuten");
  });

  it("resolveInternationalPartnerEmphasis prefers playasia for video/game", () => {
    expect(resolveInternationalPartnerEmphasis("digital", "videoa")).toBe("playasia");
    expect(resolveInternationalPartnerEmphasis("pcsoft", "game")).toBe("playasia");
    expect(resolveInternationalPartnerEmphasis("ebook", "comic")).toBe("zenmarket");
  });

  it("shouldShowZenMarketCard hides for digital video and games", () => {
    expect(shouldShowZenMarketCard("digital", "videoa")).toBe(false);
    expect(shouldShowZenMarketCard("pcsoft", "game")).toBe(false);
    expect(shouldShowZenMarketCard("ebook", "comic")).toBe(true);
    expect(shouldShowZenMarketCard("mono", "dvd")).toBe(true);
  });

  it("builds zenmarket and play-asia urls without affiliate ids", () => {
    vi.stubEnv("NEXT_PUBLIC_ZENMARKET_AFFID", "zm123");
    vi.stubEnv("NEXT_PUBLIC_PLAYASIA_AFFILIATE_ID", "pa456");

    expect(buildZenMarketSearchUrl("Test Title", { locale: "cn", store: "rakuten" }))
      .toContain("zenmarket.jp/cn/rakuten.aspx");
    expect(buildZenMarketSearchUrl("Test Title", { locale: "cn", store: "rakuten" }))
      .not.toContain("affid=");

    expect(buildZenMarketPortalUrl("tw")).toContain("zenmarket.jp/tw/othershops.aspx");
    expect(buildZenMarketPortalUrl("tw")).not.toContain("affid=");

    expect(buildPlayAsiaSearchUrl("Test Title")).toContain("play-asia.com/search");
    expect(buildPlayAsiaSearchUrl("Test Title")).not.toContain("affiliate_id=");

    expect(buildPlayAsiaGiftCardUrl("nintendo")).toContain("Nintendo");
    expect(buildPlayAsiaGiftCardUrl()).toContain("Japan+gift+card");
  });

  it("suggestPlayAsiaPlatform detects platform keywords", () => {
    expect(suggestPlayAsiaPlatform("Nintendo Switch game")).toBe("nintendo");
    expect(suggestPlayAsiaPlatform("PS5 ソフト")).toBe("psn");
    expect(suggestPlayAsiaPlatform("Steam key")).toBe("steam");
    expect(suggestPlayAsiaPlatform("other")).toBe("general");
  });

  it("ignores tracking context for affiliate params", () => {
    vi.stubEnv("NEXT_PUBLIC_ZENMARKET_AFFID", "zm123");
    vi.stubEnv("NEXT_PUBLIC_PLAYASIA_AFFILIATE_ID", "pa456");

    const tracking = { contentId: "abc123", surface: "product_detail" as const };
    expect(buildZenMarketSearchUrl("Title", { locale: "cn", tracking })).not.toContain(
      "affid=",
    );
    expect(buildPlayAsiaSearchUrl("Title", tracking)).not.toContain("affiliate_id=");
  });

  it("buildInternationalAffiliateLinks aggregates urls", () => {
    const links = buildInternationalAffiliateLinks({
      title: "【作品】タイトル",
      genres: ["Steam"],
      service: "digital",
      floor: "videoa",
    });
    expect(links.searchQuery).toBeTruthy();
    expect(links.zenMarketUrl).toContain("zenmarket.jp");
    expect(links.playAsiaUrl).toContain("play-asia.com");
    expect(links.playAsiaUrl).not.toContain("affiliate_id=");
    expect(links.playAsiaPlatform).toBe("steam");
    expect(links.partnerEmphasis).toBe("playasia");
    expect(links.showZenMarket).toBe(false);
  });

  it("buildInternationalAffiliateLinks enables zenmarket for physical goods", () => {
    const links = buildInternationalAffiliateLinks({
      title: "同人誌",
      service: "mono",
      floor: "book",
    });
    expect(links.partnerEmphasis).toBe("zenmarket");
    expect(links.showZenMarket).toBe(true);
  });

  it("buildZenMarketUrl delegates to search or portal", () => {
    expect(buildZenMarketUrl("Title", "cn")).toContain("rakuten.aspx");
    expect(buildZenMarketUrl("  ", "cn")).toContain("othershops.aspx");
    expect(buildZenMarketUrl()).toContain("othershops.aspx");
  });

  it("does not attach partner id fallback as affiliate_id", () => {
    vi.stubEnv("NEXT_PUBLIC_PLAYASIA_AFFILIATE_ID", "");
    vi.stubEnv("NEXT_PUBLIC_PLAYASIA_PARTNER_ID", "partner789");
    expect(buildPlayAsiaSearchUrl("q")).not.toContain("affiliate_id=");
  });
});
