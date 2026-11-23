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

function requestWithAuth(path: string, authorization?: string) {
  const headers: Record<string, string> = {
    host: "www.fanzaportal.com",
    "x-forwarded-host": "www.fanzaportal.com",
  };
  if (authorization) headers.authorization = authorization;
  return new NextRequest(`https://www.fanzaportal.com${path}`, { headers });
}

describe("middleware admin Basic auth", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.fanzaportal.com");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 401 for /admin without credentials", () => {
    vi.stubEnv("ADMIN_USER", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "secret");
    const res = middleware(requestWithAuth("/admin/affiliate-clicks"));
    expect(res.status).toBe(401);
  });

  it("returns 401 for /api/ranking/affiliate without credentials", () => {
    vi.stubEnv("ADMIN_USER", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "secret");
    const res = middleware(requestWithAuth("/api/ranking/affiliate"));
    expect(res.status).toBe(401);
  });

  it("returns 401 when env unset (fail-closed)", () => {
    vi.stubEnv("ADMIN_USER", "");
    vi.stubEnv("ADMIN_PASSWORD", "");
    const res = middleware(
      requestWithAuth(
        "/admin/affiliate-clicks",
        `Basic ${btoa("admin:secret")}`,
      ),
    );
    expect(res.status).toBe(401);
  });

  it("passes /admin with valid credentials", () => {
    vi.stubEnv("ADMIN_USER", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "secret");
    const res = middleware(
      requestWithAuth(
        "/admin/affiliate-clicks",
        `Basic ${btoa("admin:secret")}`,
      ),
    );
    expect(res.status).toBe(200);
  });

  it("does not require auth for public ranking pages", () => {
    vi.stubEnv("ADMIN_USER", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "secret");
    const res = middleware(requestWithAuth("/ranking/genre/access"));
    expect(res.status).toBe(200);
  });
});

