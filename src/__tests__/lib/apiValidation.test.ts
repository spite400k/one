import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  getClientIp,
  isValidAccessType,
  isValidContentId,
  isValidFanzaUrl,
  isValidFloor,
  isValidScreenId,
  sanitizeFilterName,
} from "@/lib/apiValidation";

describe("apiValidation", () => {
  it("getClientIp prefers x-forwarded-for", () => {
    const req = new Request("https://example.com", {
      headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
    });
    expect(getClientIp(req)).toBe("1.2.3.4");
  });

  it("getClientIp falls back to x-real-ip", () => {
    const req = new Request("https://example.com", {
      headers: { "x-real-ip": "9.9.9.9" },
    });
    expect(getClientIp(req)).toBe("9.9.9.9");
  });

  it("getClientIp defaults to 0.0.0.0", () => {
    expect(getClientIp(new Request("https://example.com"))).toBe("0.0.0.0");
  });

  it("validates content id, floor, access type, screen id", () => {
    expect(isValidContentId("abc_123")).toBe(true);
    expect(isValidContentId("ab")).toBe(false);
    expect(isValidFloor("videoa")).toBe(true);
    expect(isValidFloor("unknown")).toBe(false);
    expect(isValidAccessType("click")).toBe(true);
    expect(isValidAccessType("invalid")).toBe(false);
    expect(isValidScreenId("Home")).toBe(true);
    expect(isValidScreenId("HomeHero")).toBe(true);
    expect(isValidScreenId("DmmPremiumCTAHero")).toBe(true);
    expect(isValidScreenId("SampleImagesViewer")).toBe(true);
    expect(isValidScreenId("Unknown")).toBe(false);
  });

  it("sanitizeFilterName strips special chars and truncates", () => {
    expect(sanitizeFilterName("test%_name()")).toBe("testname");
    expect(sanitizeFilterName("a".repeat(150)).length).toBe(100);
  });

  it("checkRateLimit allows, blocks, and resets window", () => {
    const key = `test-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000)).toBe(true);
    expect(checkRateLimit(key, 2, 60_000)).toBe(true);
    expect(checkRateLimit(key, 2, 60_000)).toBe(false);

    const expiredKey = `expired-${Date.now()}`;
    expect(checkRateLimit(expiredKey, 1, -1)).toBe(true);
    expect(checkRateLimit(expiredKey, 1, 60_000)).toBe(true);
  });

  it("isValidFanzaUrl validates https fanza/dmm hosts", () => {
    expect(isValidFanzaUrl("https://www.dmm.co.jp/product/1")).toBe(true);
    expect(isValidFanzaUrl("https://video.dmm.co.jp/a/1/2/")).toBe(true);
    expect(isValidFanzaUrl("https://www.fanza.co.jp/product/1")).toBe(true);
    expect(isValidFanzaUrl("http://www.dmm.co.jp/product/1")).toBe(false);
    expect(isValidFanzaUrl("https://evil.com/product/1")).toBe(false);
    expect(isValidFanzaUrl("not-a-url")).toBe(false);
  });
});
