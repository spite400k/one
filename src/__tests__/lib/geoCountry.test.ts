import { afterEach, describe, expect, it, vi } from "vitest";
import {
  VISITOR_COUNTRY_COOKIE,
  getClientCountryCode,
  isChineseRegionCountry,
  resolveCountryCodeFromHeaders,
} from "@/lib/geoCountry";

describe("geoCountry", () => {
  afterEach(() => {
    document.cookie = `${VISITOR_COUNTRY_COOKIE}=; Max-Age=0; path=/`;
  });

  it("resolveCountryCodeFromHeaders prefers cf-ipcountry", () => {
    const headers = new Headers({
      "cf-ipcountry": "cn",
      "x-vercel-ip-country": "JP",
    });
    expect(resolveCountryCodeFromHeaders(headers)).toBe("CN");
  });

  it("resolveCountryCodeFromHeaders falls back to x-vercel-ip-country", () => {
    const headers = new Headers({ "x-vercel-ip-country": "tw" });
    expect(resolveCountryCodeFromHeaders(headers)).toBe("TW");
  });

  it("resolveCountryCodeFromHeaders ignores unknown codes", () => {
    expect(resolveCountryCodeFromHeaders(new Headers({ "cf-ipcountry": "XX" }))).toBeNull();
    expect(resolveCountryCodeFromHeaders(new Headers({ "cf-ipcountry": "T1" }))).toBeNull();
    expect(resolveCountryCodeFromHeaders(new Headers())).toBeNull();
  });

  it("resolveCountryCodeFromHeaders uses x-dev-ip-country in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    const headers = new Headers({ "x-dev-ip-country": "cn" });
    expect(resolveCountryCodeFromHeaders(headers)).toBe("CN");
    vi.unstubAllEnvs();
  });

  it("resolveCountryCodeFromHeaders ignores x-dev-ip-country in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const headers = new Headers({ "x-dev-ip-country": "cn" });
    expect(resolveCountryCodeFromHeaders(headers)).toBeNull();
    vi.unstubAllEnvs();
  });

  it("isChineseRegionCountry matches CN/HK/MO/TW only", () => {
    expect(isChineseRegionCountry("CN")).toBe(true);
    expect(isChineseRegionCountry("hk")).toBe(true);
    expect(isChineseRegionCountry("MO")).toBe(true);
    expect(isChineseRegionCountry("TW")).toBe(true);
    expect(isChineseRegionCountry("JP")).toBe(false);
    expect(isChineseRegionCountry(null)).toBe(false);
  });

  it("getClientCountryCode reads middleware cookie", () => {
    document.cookie = `${VISITOR_COUNTRY_COOKIE}=cn; path=/`;
    expect(getClientCountryCode()).toBe("CN");
  });

  it("getClientCountryCode returns null when cookie is absent", () => {
    expect(getClientCountryCode()).toBeNull();
  });
});
