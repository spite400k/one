import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/cloudflareRequest", () => ({
  shouldRejectDirectOriginAccess: () => false,
}));

vi.mock("@/lib/botControl", () => ({
  isDisallowedSpamCrawler: () => false,
  isHighNoiseCountry: () => false,
  looksLikeAutomatedClient: () => false,
}));

import { middleware } from "../../middleware";
import { stubFanzaPortalSiteEnv } from "@/__tests__/helpers/siteEnv";

function requestWith(headers: Record<string, string>, path = "/videoa") {
  return new NextRequest(`https://www.fanzaportal.com${path}`, {
    headers: {
      host: "www.fanzaportal.com",
      "x-forwarded-host": "www.fanzaportal.com",
      ...headers,
    },
  });
}

describe("middleware access gate", () => {
  beforeEach(() => {
    vi.stubEnv("VERCEL", "1");
    stubFanzaPortalSiteEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 200 for a browser in Japan", () => {
    const res = middleware(
      requestWith({
        "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
        "x-vercel-ip-country": "JP",
      }),
    );
    expect(res.status).toBe(200);
  });

  it("returns 403 with no-store outside Japan or when the country is missing", () => {
    for (const headers of [
      { "user-agent": "Mozilla/5.0 Chrome/120.0.0.0", "x-vercel-ip-country": "US" },
      { "user-agent": "Mozilla/5.0 Chrome/120.0.0.0" },
      {
        "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
        "cf-ipcountry": "CN",
        "x-vercel-ip-country": "JP",
      },
    ]) {
      const res = middleware(requestWith(headers));
      expect(res.status).toBe(403);
      expect(res.headers.get("cache-control")).toBe("no-store");
    }
  });

  it("allows Japan behind Cloudflare even when x-vercel-ip-country is not JP", () => {
    const res = middleware(
      requestWith({
        "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
        "cf-ipcountry": "JP",
        "x-vercel-ip-country": "US",
      }),
    );
    expect(res.status).toBe(200);
  });

  it("returns 200 for Googlebot outside Japan", () => {
    const res = middleware(
      requestWith({
        "user-agent":
          "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
        "x-vercel-ip-country": "US",
      }),
    );
    expect(res.status).toBe(200);
  });

  it("returns 200 for Google-InspectionTool (smartphone) outside Japan", () => {
    const res = middleware(
      requestWith({
        "user-agent":
          "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/W.X.Y.Z Mobile Safari/537.36 (compatible; Google-InspectionTool/1.0)",
        "cf-ipcountry": "US",
        "x-vercel-ip-country": "US",
      }),
    );
    expect(res.status).toBe(200);
  });

  it("returns 200 for Google-Site-Verification outside Japan (GSC ownership)", () => {
    const res = middleware(
      requestWith({
        "user-agent": "Mozilla/5.0 (compatible; Google-Site-Verification/1.0)",
        "x-vercel-ip-country": "US",
      }),
    );
    expect(res.status).toBe(200);
  });

  it("returns 200 for GoogleOther and Storebot-Google outside Japan", () => {
    for (const userAgent of [
      "Mozilla/5.0 (compatible; GoogleOther)",
      "Mozilla/5.0 (Linux; Android 8.0; Pixel 2 Build/OPD3.170816.012; Storebot-Google/1.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/W.X.Y.Z Mobile Safari/537.36",
    ]) {
      const res = middleware(
        requestWith({
          "user-agent": userAgent,
          "x-vercel-ip-country": "US",
        }),
      );
      expect(res.status).toBe(200);
    }
  });

  it("returns 403 for a denied crawler in Japan", () => {
    const res = middleware(
      requestWith({
        "user-agent": "Mozilla/5.0 (compatible; AhrefsBot/7.0)",
        "x-vercel-ip-country": "JP",
      }),
    );
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("301 redirects apex before access deny for non-JP browsers", () => {
    const res = middleware(
      new NextRequest("https://fanzaportal.com/digital_doujin/d_714174", {
        headers: {
          host: "fanzaportal.com",
          "x-forwarded-host": "fanzaportal.com",
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
          "x-vercel-ip-country": "US",
        },
      }),
    );
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(
      "https://www.fanzaportal.com/digital_doujin/d_714174",
    );
  });

  it("still returns 403 on www after canonical host for non-JP browsers", () => {
    const res = middleware(
      requestWith({
        "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
        "x-vercel-ip-country": "US",
      }),
    );
    expect(res.status).toBe(403);
  });

  it("301 redirects legacy path before access deny for Googlebot", () => {
    const res = middleware(
      requestWith(
        {
          "user-agent":
            "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
          "x-vercel-ip-country": "US",
        },
        "/comics/b915awnmg02300",
      ),
    );
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(
      "https://www.fanzaportal.com/comic/b915awnmg02300",
    );
  });

  it("returns 410 on bltl before access deny", () => {
    const res = middleware(
      new NextRequest("https://bltl.fanzaportal.com/tl/foo", {
        headers: {
          host: "bltl.fanzaportal.com",
          "x-forwarded-host": "bltl.fanzaportal.com",
          "user-agent": "Mozilla/5.0 Chrome/120.0.0.0",
          "x-vercel-ip-country": "US",
        },
      }),
    );
    expect(res.status).toBe(410);
    expect(res.headers.get("location")).toBeNull();
  });
});
