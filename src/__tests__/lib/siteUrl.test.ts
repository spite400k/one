import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl, normalizeSiteOrigin } from "@/lib/siteUrl";

describe("normalizeSiteOrigin", () => {
  it("forces www for fanzaportal apex and www", () => {
    expect(normalizeSiteOrigin("https://fanzaportal.com")).toBe(
      "https://www.fanzaportal.com",
    );
    expect(normalizeSiteOrigin("https://fanzaportal.com/")).toBe(
      "https://www.fanzaportal.com",
    );
    expect(normalizeSiteOrigin("https://www.fanzaportal.com/")).toBe(
      "https://www.fanzaportal.com",
    );
  });

  it("preserves non-production hosts", () => {
    expect(normalizeSiteOrigin("https://example.com/")).toBe("https://example.com");
    expect(normalizeSiteOrigin("http://localhost:3000")).toBe(
      "http://localhost:3000",
    );
  });

  it("falls back on invalid input", () => {
    expect(normalizeSiteOrigin("")).toBe("https://www.fanzaportal.com");
    expect(normalizeSiteOrigin("not-a-url")).toBe("https://www.fanzaportal.com");
  });
});

describe("getSiteUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("normalizes naked NEXT_PUBLIC_SITE_URL to www when site has no seo.siteUrl", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://fanzaportal.com");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "bishojo-av");
    expect(getSiteUrl()).toBe("https://www.fanzaportal.com");
  });

  it("prefers NEXT_PUBLIC_SITE_URL over sites seo.siteUrl", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://custom.example.com/");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "kyonyu-av");
    expect(getSiteUrl()).toBe("https://custom.example.com");
  });

  it("ignores legacy fanzaportal env when seo.siteUrl is set", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.fanzaportal.com");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "kyonyu-av");
    expect(getSiteUrl()).toBe("https://kyonyu.vercel.app");
  });

  it("falls back to sites/<id>.json seo.siteUrl when env unset", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "kyonyu-av");
    expect(getSiteUrl()).toBe("https://kyonyu.vercel.app");
  });

  it("falls back to DEFAULT when site has no seo.siteUrl", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "bishojo-av");
    expect(getSiteUrl()).toBe("https://www.fanzaportal.com");
  });
});

