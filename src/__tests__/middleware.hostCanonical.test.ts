import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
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

function requestFor(host: string, path = "/", search = "") {
  const url = `https://${host}${path}${search}`;
  return new NextRequest(url, {
    headers: {
      host,
      "x-forwarded-host": host,
    },
  });
}

describe("middleware host canonicalization", () => {
  beforeEach(() => {
    stubFanzaPortalSiteEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("301 redirects apex to www in one hop, including legacy paths", () => {
    const res = middleware(requestFor("fanzaportal.com", "/videos/foo", "?x=1"));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(
      "https://www.fanzaportal.com/videoc/foo?x=1",
    );
  });

  it("301 redirects apex home to www", () => {
    const res = middleware(requestFor("fanzaportal.com", "/"));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://www.fanzaportal.com/");
  });

  it("returns 410 Gone on bltl instead of redirecting to www", () => {
    const res = middleware(requestFor("bltl.fanzaportal.com", "/tl/foo"));
    expect(res.status).toBe(410);
    expect(res.headers.get("location")).toBeNull();
  });

  it("serves Disallow-all robots.txt on bltl without redirect", async () => {
    const res = middleware(requestFor("bltl.fanzaportal.com", "/robots.txt"));
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Disallow: /");
    expect(res.headers.get("location")).toBeNull();
  });

  it("returns 410 Gone on av host", () => {
    const res = middleware(requestFor("av.fanzaportal.com", "/videoa"));
    expect(res.status).toBe(410);
  });

  it("passes through www with canonical Link header", () => {
    const res = middleware(requestFor("www.fanzaportal.com", "/videoa"));
    expect(res.status).toBe(200);
    expect(res.headers.get("link")).toBe(
      '<https://www.fanzaportal.com/videoa>; rel="canonical"',
    );
  });

  it("301 redirects legacy path on www in one hop", () => {
    const res = middleware(requestFor("www.fanzaportal.com", "/ebook/comic/x"));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(
      "https://www.fanzaportal.com/comic/x",
    );
  });
});
