import { describe, expect, it, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  isAuthorizedAdmin,
  requiresAdminAuth,
  unauthorizedBasicAuthResponse,
} from "@/lib/adminBasicAuth";

function requestWithAuth(path: string, authorization?: string) {
  const headers = new Headers({ host: "www.fanzaportal.com" });
  if (authorization) headers.set("authorization", authorization);
  return new NextRequest(`https://www.fanzaportal.com${path}`, { headers });
}

describe("adminBasicAuth", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("requiresAdminAuth matches admin and affiliate API paths", () => {
    expect(requiresAdminAuth("/admin")).toBe(true);
    expect(requiresAdminAuth("/admin/affiliate-clicks")).toBe(true);
    expect(requiresAdminAuth("/api/ranking/affiliate")).toBe(true);
    expect(requiresAdminAuth("/api/ranking/affiliate?days=7")).toBe(true);
    expect(requiresAdminAuth("/ranking/access")).toBe(false);
    expect(requiresAdminAuth("/api/ranking/access")).toBe(false);
  });

  it("fail-closed when ADMIN_USER/PASSWORD unset", () => {
    vi.stubEnv("ADMIN_USER", "");
    vi.stubEnv("ADMIN_PASSWORD", "");
    const encoded = btoa("admin:secret");
    expect(
      isAuthorizedAdmin(requestWithAuth("/admin", `Basic ${encoded}`)),
    ).toBe(false);
  });

  it("rejects missing or wrong credentials", () => {
    vi.stubEnv("ADMIN_USER", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "secret");
    expect(isAuthorizedAdmin(requestWithAuth("/admin"))).toBe(false);
    expect(
      isAuthorizedAdmin(requestWithAuth("/admin", "Basic not-base64!!!")),
    ).toBe(false);
    expect(
      isAuthorizedAdmin(
        requestWithAuth("/admin", `Basic ${btoa("admin:wrong")}`),
      ),
    ).toBe(false);
  });

  it("accepts correct Basic credentials (password may contain colon)", () => {
    vi.stubEnv("ADMIN_USER", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "se:cret");
    expect(
      isAuthorizedAdmin(
        requestWithAuth("/admin", `Basic ${btoa("admin:se:cret")}`),
      ),
    ).toBe(true);
  });

  it("unauthorized response is 401 with WWW-Authenticate", () => {
    const res = unauthorizedBasicAuthResponse();
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toContain("Basic");
  });
});
