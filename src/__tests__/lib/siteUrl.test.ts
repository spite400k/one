import { afterEach, describe, expect, it } from "vitest";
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
  const env = process.env;

  afterEach(() => {
    process.env = { ...env };
  });

  it("normalizes naked NEXT_PUBLIC_SITE_URL to www", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://fanzaportal.com";
    expect(getSiteUrl()).toBe("https://www.fanzaportal.com");
  });

  it("uses default when unset", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("https://www.fanzaportal.com");
  });
});
