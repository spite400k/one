import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildCanonicalSiteUrl,
  getApexHost,
  getCanonicalHost,
  isBlockedCrawlHost,
  normalizeHost,
  shouldRedirectLegacyPortalHost,
  shouldRedirectToCanonicalHost,
} from "@/lib/isBlockedCrawlHost";
import { stubFanzaPortalSiteEnv } from "@/__tests__/helpers/siteEnv";

describe("isBlockedCrawlHost", () => {
  beforeEach(() => {
    stubFanzaPortalSiteEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("blocks bltl and av hosts derived from apex", () => {
    expect(isBlockedCrawlHost("bltl.fanzaportal.com")).toBe(true);
    expect(isBlockedCrawlHost("www.bltl.fanzaportal.com")).toBe(true);
    expect(isBlockedCrawlHost("av.fanzaportal.com")).toBe(true);
    expect(isBlockedCrawlHost("www.av.fanzaportal.com")).toBe(true);
    expect(isBlockedCrawlHost("BLTL.fanzaportal.com:443")).toBe(true);
  });

  it("allows canonical host", () => {
    expect(isBlockedCrawlHost("www.fanzaportal.com")).toBe(false);
    expect(isBlockedCrawlHost("fanzaportal.com")).toBe(false);
  });

  it("treats blocked hosts as crawl-budget sinks (not redirect targets)", () => {
    // middleware はこれらを 410 にする。apex だけ www へ 301。
    expect(isBlockedCrawlHost("bltl.fanzaportal.com")).toBe(true);
    expect(shouldRedirectToCanonicalHost("bltl.fanzaportal.com")).toBe(false);
    expect(shouldRedirectToCanonicalHost("fanzaportal.com")).toBe(true);
    expect(shouldRedirectToCanonicalHost("www.fanzaportal.com")).toBe(false);
  });

  it("redirects legacy dmmportal hosts to canonical", () => {
    expect(shouldRedirectLegacyPortalHost("www.dmmportal.jp")).toBe(true);
    expect(shouldRedirectLegacyPortalHost("dmmportal.jp")).toBe(true);
    expect(shouldRedirectLegacyPortalHost("www.fanzaportal.com")).toBe(false);
    expect(shouldRedirectToCanonicalHost("www.dmmportal.jp")).toBe(true);
    expect(shouldRedirectToCanonicalHost("dmmportal.jp")).toBe(true);
  });

  it("normalizeHost strips port", () => {
    expect(normalizeHost("WWW.FanzaPortal.COM:3000")).toBe("www.fanzaportal.com");
  });

  it("getCanonicalHost and getApexHost match default site URL", () => {
    expect(getCanonicalHost()).toBe("www.fanzaportal.com");
    expect(getApexHost()).toBe("fanzaportal.com");
  });

  it("buildCanonicalSiteUrl uses www host", () => {
    expect(buildCanonicalSiteUrl("/videoa", "?q=1")).toBe(
      "https://www.fanzaportal.com/videoa?q=1",
    );
  });

  it("buildCanonicalSiteUrl omits search when omitted (Link canonical)", () => {
    expect(buildCanonicalSiteUrl("/videoa")).toBe(
      "https://www.fanzaportal.com/videoa",
    );
    expect(buildCanonicalSiteUrl("/actress/1", "")).toBe(
      "https://www.fanzaportal.com/actress/1",
    );
  });
});
