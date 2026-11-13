import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const headersMock = vi.fn();

vi.mock("next/headers", () => ({
  headers: () => headersMock(),
}));

vi.mock("@/lib/isBlockedCrawlHost", () => ({
  isBlockedCrawlHost: (host: string | null) =>
    Boolean(host && (host.startsWith("bltl.") || host.startsWith("av."))),
}));

describe("robots()", () => {
  beforeEach(() => {
    headersMock.mockReset();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://kyonyu.vercel.app");
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "kyonyu-av");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("does not emit Host (unsupported by Google)", async () => {
    headersMock.mockResolvedValue({
      get: (name: string) => (name === "host" ? "kyonyu.vercel.app" : null),
    });

    const { default: robots } = await import("@/app/robots");
    const result = await robots();

    expect(result).not.toHaveProperty("host");
    expect(result.sitemap).toBe("https://kyonyu.vercel.app/sitemap.xml");
    const starRule = Array.isArray(result.rules)
      ? result.rules.find((rule) => rule.userAgent === "*")
      : result.rules;
    expect(starRule?.disallow).toEqual(
      expect.arrayContaining(["/actress/kana/"]),
    );

    const gptBotRule = Array.isArray(result.rules)
      ? result.rules.find((rule) => rule.userAgent === "GPTBot")
      : undefined;
    expect(gptBotRule).toEqual({ userAgent: "GPTBot", allow: "/" });
  });

  it("disallows all on blocked crawl hosts", async () => {
    headersMock.mockResolvedValue({
      get: (name: string) => (name === "host" ? "bltl.fanzaportal.com" : null),
    });

    const { default: robots } = await import("@/app/robots");
    const result = await robots();

    expect(result).toEqual({
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    });
    expect(result).not.toHaveProperty("host");
  });
});
