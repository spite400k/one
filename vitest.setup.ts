import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";
import "./src/test/mocks/next.tsx";
import "./src/test/mocks/libs.ts";

process.env.NEXT_PUBLIC_SUPABASE_URL ??= "https://test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY ??= "test-service-role-key";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??= "test-anon-key";
process.env.NEXT_PUBLIC_SITE_URL ??= "https://www.fanzaportal.com";
process.env.DMM_API_ID ??= "test-api-id";
process.env.DMM_AFFILIATE_ID ??= "test-affiliate-id";
process.env.NEXT_PUBLIC_DMM_AFFILIATE_ID ??= "test-affiliate-id";
process.env.S3_BUCKET ??= "test-bucket";
process.env.S3_REGION ??= "ap-northeast-1";
process.env.S3_ACCESS_KEY ??= "test-access-key";
process.env.S3_SECRET_KEY ??= "test-secret-key";

class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  constructor(public callback: IntersectionObserverCallback) {}
  trigger(isIntersecting: boolean) {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

vi.stubGlobal(
  "fetch",
  vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
      status: 200,
    }),
  ),
);

if (typeof window !== "undefined") {
  window.requestIdleCallback = ((cb: IdleRequestCallback, _options?: IdleRequestOptions) =>
    window.setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 50 }), 0)) as typeof window.requestIdleCallback;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}
