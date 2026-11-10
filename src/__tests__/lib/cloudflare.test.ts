import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildNoiseCountryBotChallengeExpression,
  buildNonJapanVisitorBlockExpression,
  buildSpamCrawlerBlockExpression,
} from "@/lib/buildCloudflareWafExpression";
import {
  isCloudflareProxiedRequest,
  resolveClientIpFromHeaders,
  shouldEnforceCloudflareOnly,
  shouldRejectDirectOriginAccess,
} from "@/lib/cloudflareRequest";

describe("cloudflareRequest", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("isCloudflareProxiedRequest detects cf-ray", () => {
    expect(isCloudflareProxiedRequest(new Headers())).toBe(false);
    expect(isCloudflareProxiedRequest(new Headers({ "cf-ray": "abc" }))).toBe(true);
  });

  it("resolveClientIpFromHeaders prefers cf-connecting-ip", () => {
    const headers = new Headers({
      "cf-connecting-ip": "1.2.3.4",
      "x-forwarded-for": "9.9.9.9",
    });
    expect(resolveClientIpFromHeaders(headers)).toBe("1.2.3.4");
  });

  it("shouldEnforceCloudflareOnly is false without BEHIND_CLOUDFLARE", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(shouldEnforceCloudflareOnly("www.fanzaportal.com")).toBe(false);
  });

  it("shouldEnforceCloudflareOnly matches canonical and apex hosts", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BEHIND_CLOUDFLARE", "1");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.fanzaportal.com");

    expect(shouldEnforceCloudflareOnly("www.fanzaportal.com")).toBe(true);
    expect(shouldEnforceCloudflareOnly("fanzaportal.com")).toBe(true);
    expect(shouldEnforceCloudflareOnly("preview.vercel.app")).toBe(false);
  });

  it("shouldRejectDirectOriginAccess blocks non-CF on production canonical host", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BEHIND_CLOUDFLARE", "1");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.fanzaportal.com");

    expect(
      shouldRejectDirectOriginAccess(
        new Headers(),
        "www.fanzaportal.com",
        "/actress/123",
      ),
    ).toBe(true);

    expect(
      shouldRejectDirectOriginAccess(
        new Headers({ "cf-ray": "abc" }),
        "www.fanzaportal.com",
        "/actress/123",
      ),
    ).toBe(false);
  });

  it("shouldRejectDirectOriginAccess allows policy assets without cf-ray", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("BEHIND_CLOUDFLARE", "1");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.fanzaportal.com");

    expect(
      shouldRejectDirectOriginAccess(
        new Headers(),
        "www.fanzaportal.com",
        "/robots.txt",
      ),
    ).toBe(false);

    expect(
      shouldRejectDirectOriginAccess(
        new Headers(),
        "www.fanzaportal.com",
        "/sitemap.xml",
      ),
    ).toBe(false);
  });
});

describe("buildCloudflareWafExpression", () => {
  it("buildSpamCrawlerBlockExpression blocks yandex but not googlebot (case-insensitive)", () => {
    const expr = buildSpamCrawlerBlockExpression();
    expect(expr).toContain('lower(http.user_agent) contains "yandex"');
    expect(expr).toContain('not (lower(http.user_agent) contains "googlebot"');
    expect(expr).toContain('lower(http.user_agent) contains "google-inspectiontool"');
  });

  it("buildNoiseCountryBotChallengeExpression includes high-noise countries", () => {
    const expr = buildNoiseCountryBotChallengeExpression();
    expect(expr).toContain('ip.geoip.country eq "CN"');
    expect(expr).toContain('lower(http.user_agent) contains "bot"');
    expect(expr).toContain('not (lower(http.user_agent) contains "googlebot"');
  });

  it("buildNonJapanVisitorBlockExpression blocks non-JP except verified/search bots", () => {
    const expr = buildNonJapanVisitorBlockExpression();
    expect(expr).toContain('not ip.geoip.country eq "JP"');
    expect(expr).toContain("not cf.client.bot");
    expect(expr).toContain('lower(http.user_agent) contains "googlebot"');
    expect(expr).toContain('lower(http.user_agent) contains "google-inspectiontool"');
    expect(expr).toContain('lower(http.user_agent) contains "bingbot"');
    expect(expr).not.toContain("twitterbot");
  });
});
