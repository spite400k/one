import { afterEach, describe, expect, it } from "vitest";
import { getInternalBaseUrl } from "@/lib/internalBaseUrl";

describe("getInternalBaseUrl", () => {
  const env = process.env;

  afterEach(() => {
    process.env = { ...env };
  });

  it("uses NEXT_PUBLIC_SITE_URL without trailing slash", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com/";
    delete process.env.VERCEL_URL;
    expect(getInternalBaseUrl()).toBe("https://example.com");
  });

  it("uses VERCEL_URL when site url is unset", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_URL = "my-app.vercel.app";
    expect(getInternalBaseUrl()).toBe("https://my-app.vercel.app");
  });

  it("falls back to localhost with PORT", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.VERCEL_URL;
    process.env.PORT = "3001";
    expect(getInternalBaseUrl()).toBe("http://localhost:3001");
  });
});
