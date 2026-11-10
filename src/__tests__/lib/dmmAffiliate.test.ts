import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildDmmAffiliateUrl,
  replaceAffiliateIdInUrl,
  resolveAffiliateUrl,
  resolveDmmAffiliateId,
  withAffiliateUrls,
  withAffiliateUrlsList,
} from "@/lib/dmmAffiliate";

describe("dmmAffiliate", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolveDmmAffiliateId prefers NEXT_PUBLIC_DMM_AFFILIATE_ID", () => {
    vi.stubEnv("NEXT_PUBLIC_DMM_AFFILIATE_ID", "  site-a  ");
    vi.stubEnv("DMM_AFFILIATE_ID", "site-b");
    expect(resolveDmmAffiliateId()).toBe("site-a");
  });

  it("resolveDmmAffiliateId falls back to DMM_AFFILIATE_ID", () => {
    vi.stubEnv("NEXT_PUBLIC_DMM_AFFILIATE_ID", "");
    vi.stubEnv("DMM_AFFILIATE_ID", "site-b");
    expect(resolveDmmAffiliateId()).toBe("site-b");
  });

  it("resolveDmmAffiliateId returns null when unset", () => {
    vi.stubEnv("NEXT_PUBLIC_DMM_AFFILIATE_ID", "");
    vi.stubEnv("DMM_AFFILIATE_ID", "");
    expect(resolveDmmAffiliateId()).toBeNull();
  });

  it("buildDmmAffiliateUrl builds al.fanza.co.jp link", () => {
    const url = buildDmmAffiliateUrl(
      "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=abc/",
      "my-site-001",
    );
    expect(url).toBe(
      "https://al.fanza.co.jp/?lurl=https%3A%2F%2Fwww.dmm.co.jp%2Fdigital%2Fvideoa%2F-%2Fdetail%2F%3D%2Fcid%3Dabc%2F&af_id=my-site-001",
    );
  });

  it("buildDmmAffiliateUrl returns null without id or item url", () => {
    expect(buildDmmAffiliateUrl("https://example.com", "")).toBeNull();
    expect(buildDmmAffiliateUrl("", "id")).toBeNull();
    expect(buildDmmAffiliateUrl("  ", "id")).toBeNull();
  });

  it("replaceAffiliateIdInUrl replaces af_id and affiliate_id", () => {
    expect(
      replaceAffiliateIdInUrl(
        "https://al.fanza.co.jp/?lurl=https%3A%2F%2Fx&af_id=old",
        "new",
      ),
    ).toBe("https://al.fanza.co.jp/?lurl=https%3A%2F%2Fx&af_id=new");

    expect(
      replaceAffiliateIdInUrl(
        "https://example.com/?affiliate_id=old",
        "new",
      ),
    ).toBe("https://example.com/?affiliate_id=new");
  });

  it("replaceAffiliateIdInUrl wraps plain item url when no affiliate param", () => {
    const url = replaceAffiliateIdInUrl(
      "https://www.dmm.co.jp/product/1",
      "portal-99",
    );
    expect(url).toContain("af_id=portal-99");
    expect(url).toContain("lurl=");
  });

  it("replaceAffiliateIdInUrl returns null for invalid url", () => {
    expect(replaceAffiliateIdInUrl("not-a-url", "id")).toBeNull();
  });

  it("resolveAffiliateUrl prefers item_url over stored affiliate_url", () => {
    const url = resolveAffiliateUrl({
      item_url: "https://www.dmm.co.jp/item/1",
      affiliate_url: "https://al.fanza.co.jp/?lurl=x&af_id=old",
    });
    expect(url).toContain("af_id=test-affiliate-id");
    expect(url).toContain(encodeURIComponent("https://www.dmm.co.jp/item/1"));
  });

  it("resolveAffiliateUrl replaces af_id when item_url is missing", () => {
    const url = resolveAffiliateUrl({
      affiliate_url: "https://al.fanza.co.jp/?lurl=x&af_id=old",
    });
    expect(url).toBe("https://al.fanza.co.jp/?lurl=x&af_id=test-affiliate-id");
  });

  it("resolveAffiliateUrl returns empty string when no url fields", () => {
    expect(resolveAffiliateUrl({})).toBe("");
  });

  it("withAffiliateUrls applies purchase and tachiyomi urls", () => {
    const item = withAffiliateUrls({
      item_url: "https://www.dmm.co.jp/item/1",
      affiliate_url: "https://al.fanza.co.jp/?lurl=x&af_id=old",
      tachiyomi_affiliate_url:
        "https://al.fanza.co.jp/?lurl=read&af_id=old-tachi",
    });

    expect(item.affiliate_url).toContain("af_id=test-affiliate-id");
    expect(item.tachiyomi_affiliate_url).toBe(
      "https://al.fanza.co.jp/?lurl=read&af_id=test-affiliate-id",
    );
  });

  it("withAffiliateUrlsList maps all items", () => {
    const items = withAffiliateUrlsList([
      { item_url: "https://www.dmm.co.jp/a" },
      { affiliate_url: "https://al.fanza.co.jp/?lurl=b&af_id=old" },
    ]);
    expect(items).toHaveLength(2);
    expect(items[0].affiliate_url).toContain("af_id=test-affiliate-id");
    expect(items[1].affiliate_url).toContain("af_id=test-affiliate-id");
  });
});
