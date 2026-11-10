import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.unmock("@/lib/gtag");

describe("gtag", () => {
  const gtagFn = vi.fn();
  let gtag: typeof import("@/lib/gtag");

  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-TEST");
    Object.defineProperty(window, "gtag", {
      value: gtagFn,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, "location", {
      value: { origin: "https://example.com", pathname: "/videoa/abc123", href: "https://example.com/videoa/abc123" },
      configurable: true,
    });
    Object.defineProperty(document, "title", {
      value: "Test Page",
      configurable: true,
    });
    gtag = await import("@/lib/gtag");
    gtagFn.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("pageview sends event when GA is configured", () => {
    gtag.pageview("/test");
    expect(gtagFn).toHaveBeenCalledWith("event", "page_view", expect.any(Object));
  });

  it("pageview no-ops without GA_ID", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "");
    const mod = await import("@/lib/gtag");
    mod.pageview("/test");
    expect(gtagFn).not.toHaveBeenCalled();
  });

  it("event sends custom event", () => {
    gtag.event({ action: "click", category: "cat", label: "lbl", value: 1 });
    expect(gtagFn).toHaveBeenCalledWith("event", "click", expect.any(Object));
  });

  it("trackInternationalAffiliateClick sends GA4 params", () => {
    gtag.trackInternationalAffiliateClick({
      partner: "zenmarket",
      contentId: "id1",
      title: "title",
      country: "CN",
      audienceDetection: "country",
    });
    expect(gtagFn).toHaveBeenCalledWith("event", "international_affiliate_click", {
      partner: "zenmarket",
      item_id: "id1",
      item_name: "title",
      page_location: "https://example.com/videoa/abc123",
      country: "CN",
      audience_detection: "country",
    });
  });

  it("trackInternationalAffiliateClickWithAudience attaches audience meta", async () => {
    Object.defineProperty(globalThis, "navigator", {
      value: { language: "en-US", languages: ["en-US"] },
      configurable: true,
    });
    document.cookie = "fp-visitor-country=TW; path=/";

    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-TEST");
    const mod = await import("@/lib/gtag");
    gtagFn.mockReset();

    mod.trackInternationalAffiliateClickWithAudience({
      partner: "playasia",
      contentId: "banner",
      title: "banner",
    });

    expect(gtagFn).toHaveBeenCalledWith("event", "international_affiliate_click", {
      partner: "playasia",
      item_id: "banner",
      item_name: "banner",
      page_location: "https://example.com/videoa/abc123",
      country: "TW",
      audience_detection: "country",
    });

    document.cookie = "fp-visitor-country=; Max-Age=0; path=/";
  });

  it("trackAffiliateClick sends affiliate_click only", () => {
    gtag.trackAffiliateClick("Item", "id1");
    expect(gtagFn).toHaveBeenCalledTimes(1);
    expect(gtagFn).toHaveBeenCalledWith("event", "affiliate_click", {
      item_id: "id1",
      item_name: "Item",
      content_type: "videoa",
      page_location: "https://example.com/videoa/abc123",
    });
  });

  it("purchase sends purchase event", () => {
    gtag.purchase({
      transaction_id: "tx1",
      value: 100,
      items: [{ item_id: "i1", item_name: "n1" }],
    });
    expect(gtagFn).toHaveBeenCalledWith("event", "purchase", expect.any(Object));
  });

  it("no-ops when gtag is unavailable", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-TEST");
    // @ts-expect-error test override
    delete window.gtag;
    const mod = await import("@/lib/gtag");
    mod.pageview("/test");
    mod.event({ action: "x" });
    mod.trackInternationalAffiliateClick({ partner: "zenmarket", contentId: "1", title: "t" });
    mod.trackAffiliateClick("t", "1");
    mod.purchase({ transaction_id: "1", value: 1, items: [{ item_id: "1", item_name: "n" }] });
  });
});
