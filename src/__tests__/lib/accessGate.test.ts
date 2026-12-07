import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ALLOWED_SEARCH_CRAWLER_UA_PATTERN,
  ALLOWED_SEARCH_CRAWLER_UA_TOKENS,
  DENIED_CRAWLER_UA_PATTERN,
  DENIED_CRAWLER_UA_TOKENS,
  buildVercelAccessRoutes,
  isAllowedSearchCrawler,
  isDeniedCrawler,
  shouldDenyAccess,
} from "@/lib/accessGate";

const vercelJsonPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../../vercel.json",
);

describe("accessGate", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows a normal browser in Japan on Vercel", () => {
    vi.stubEnv("VERCEL", "1");
    const headers = new Headers({
      "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
      "x-vercel-ip-country": "JP",
      referer: "https://www.bing.com/",
    });
    expect(shouldDenyAccess(headers)).toBe(false);
  });

  it("denies a normal browser outside Japan or with no country on Vercel", () => {
    vi.stubEnv("VERCEL", "1");
    expect(
      shouldDenyAccess(
        new Headers({
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
          "x-vercel-ip-country": "US",
          referer: "https://www.so.com/",
        }),
      ),
    ).toBe(true);
    expect(
      shouldDenyAccess(
        new Headers({
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
        }),
      ),
    ).toBe(true);
  });

  it("uses cf-ipcountry over x-vercel-ip-country behind Cloudflare", () => {
    vi.stubEnv("VERCEL", "1");
    // CF Tokyo PoP だと x-vercel が JP になり、CN クライアントが漏れていた
    expect(
      shouldDenyAccess(
        new Headers({
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
          "cf-ipcountry": "CN",
          "x-vercel-ip-country": "JP",
        }),
      ),
    ).toBe(true);
    expect(
      shouldDenyAccess(
        new Headers({
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
          "cf-ipcountry": "US",
          "x-vercel-ip-country": "JP",
        }),
      ),
    ).toBe(true);
    // 実クライアントが JP なら、Vercel が見る PoP 国が US でも通す
    expect(
      shouldDenyAccess(
        new Headers({
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
          "cf-ipcountry": "JP",
          "x-vercel-ip-country": "US",
        }),
      ),
    ).toBe(false);
  });

  it("does not apply the country check when VERCEL is unset", () => {
    vi.stubEnv("VERCEL", "");
    expect(
      shouldDenyAccess(
        new Headers({
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
          "x-vercel-ip-country": "US",
        }),
      ),
    ).toBe(false);
  });

  it("allows listed search crawlers from outside Japan", () => {
    vi.stubEnv("VERCEL", "1");
    for (const token of ALLOWED_SEARCH_CRAWLER_UA_TOKENS) {
      const headers = new Headers({
        "user-agent": `Mozilla/5.0 (compatible; ${token.toLowerCase()}/1.0)`,
        "x-vercel-ip-country": "US",
      });
      expect(shouldDenyAccess(headers)).toBe(false);
      expect(isAllowedSearchCrawler(headers.get("user-agent"))).toBe(true);
    }
  });

  it("denies listed crawlers from Japan and does not deny an empty user-agent by itself", () => {
    vi.stubEnv("VERCEL", "1");
    for (const token of DENIED_CRAWLER_UA_TOKENS) {
      expect(
        shouldDenyAccess(
          new Headers({
            "user-agent": `Mozilla/5.0 (compatible; ${token}/1.0)`,
            "x-vercel-ip-country": "JP",
          }),
        ),
      ).toBe(true);
      expect(isDeniedCrawler(`Mozilla/5.0 (compatible; ${token}/1.0)`)).toBe(true);
    }
    expect(
      shouldDenyAccess(
        new Headers({
          "user-agent": "",
          "x-vercel-ip-country": "JP",
        }),
      ),
    ).toBe(false);
    expect(isDeniedCrawler("")).toBe(false);
    expect(isDeniedCrawler(null)).toBe(false);
  });

  it("allows AI search crawlers from outside Japan", () => {
    vi.stubEnv("VERCEL", "1");
    for (const token of [
      "OAI-SearchBot",
      "ChatGPT-User",
      "Claude-SearchBot",
      "Claude-User",
      "PerplexityBot",
      "Perplexity-User",
    ]) {
      const headers = new Headers({
        "user-agent": `Mozilla/5.0 (compatible; ${token}/1.0)`,
        "x-vercel-ip-country": "US",
      });
      expect(shouldDenyAccess(headers)).toBe(false);
      expect(isAllowedSearchCrawler(headers.get("user-agent"))).toBe(true);
    }
  });

  it("does not allow link previews or AI training crawlers through the country gate", () => {
    vi.stubEnv("VERCEL", "1");
    for (const token of [
      "Twitterbot",
      "facebookexternalhit",
      "Slackbot",
      "Discordbot",
      "Linespider",
      "GPTBot",
      "ClaudeBot",
      "Amazonbot",
      "CCBot",
      "Google-Extended",
      "BraveBot",
    ]) {
      expect(
        shouldDenyAccess(
          new Headers({
            "user-agent": `Mozilla/5.0 (compatible; ${token}/1.0)`,
            "x-vercel-ip-country": "US",
          }),
        ),
      ).toBe(true);
    }
  });

  it("keeps the allow-list pattern identical in middleware and vercel.json", () => {
    const vercel = JSON.parse(readFileSync(vercelJsonPath, "utf8")) as {
      routes: ReturnType<typeof buildVercelAccessRoutes>;
    };
    expect(vercel.routes).toEqual(buildVercelAccessRoutes());

    const allowValues = vercel.routes.flatMap((route) =>
      (route.missing ?? [])
        .filter((match) => match.key === "user-agent")
        .map((match) => match.value),
    );
    expect(allowValues.length).toBeGreaterThan(0);
    // UA は部分一致必須。文字列値だとトークン完全一致になり実 Googlebot が 403 になる。
    expect(new Set(allowValues.map((v) => JSON.stringify(v)))).toEqual(
      new Set([JSON.stringify({ re: ALLOWED_SEARCH_CRAWLER_UA_PATTERN })]),
    );

    const denyRule = vercel.routes.find((route) =>
      route.has?.some((match) => match.key === "user-agent"),
    );
    expect(denyRule?.has?.[0]?.value).toEqual({
      re: DENIED_CRAWLER_UA_PATTERN,
    });
    expect(denyRule?.mitigate).toEqual({ action: "deny" });
  });
});
