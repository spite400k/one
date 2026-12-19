import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPostRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

const checkRateLimitMock = vi.fn(() => true);
vi.mock("@/lib/apiValidation", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/apiValidation")>();
  return {
    ...actual,
    checkRateLimit: (...args: unknown[]) => checkRateLimitMock(...args),
  };
});

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { POST } from "@/app/api/access-history/route";

describe("POST /api/access-history", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    checkRateLimitMock.mockReturnValue(true);
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "jukujo-av");
    vi.stubEnv("SITE_ID", "jukujo-av");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 429 when rate limited", async () => {
    checkRateLimitMock.mockReturnValueOnce(false);
    const res = await POST(createPostRequest("/api/access-history", {}) as unknown as never);
    await expectJson(res, { status: 429, body: { error: "Too many requests" } });
  });

  it("returns 400 on invalid access_type/screen/item", async () => {
    const r1 = await POST(createPostRequest("/api/access-history", { access_type: "bad", screen_id: "Home" }) as unknown as never);
    await expectJson(r1, { status: 400, body: { error: "Invalid access_type" } });
    const r2 = await POST(createPostRequest("/api/access-history", { access_type: "click", screen_id: "bad" }) as unknown as never);
    await expectJson(r2, { status: 400, body: { error: "Invalid screen_id" } });
    const r3 = await POST(createPostRequest("/api/access-history", { access_type: "click", screen_id: "Home", item_id: "__" }) as unknown as never);
    await expectJson(r3, { status: 400, body: { error: "Invalid item_id" } });
  });

  it("logs access and returns success", async () => {
    const chain = chainable({ error: null });
    mockFrom.mockReturnValueOnce(chain);
    const req = createPostRequest("/api/access-history", {
      access_type: "click",
      screen_id: "Home",
      item_id: "none",
      user_id: "u1",
      site_id: "kyonyu-av",
    }) as unknown as Request;
    const res = await POST(req as unknown as never);
    await expectJson(res, { status: 200, body: { success: true } });
    expect(chain.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        access_type: "click",
        screen_id: "Home",
        item_id: "none",
        user_id: "u1",
        site_id: "jukujo-av",
      }),
    );
  });

  it("stores null site_id when the deploy site id is unset", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "");
    vi.stubEnv("SITE_ID", "");
    const chain = chainable({ error: null });
    mockFrom.mockReturnValueOnce(chain);
    const req = createPostRequest("/api/access-history", {
      access_type: "display",
      screen_id: "Home",
    }) as unknown as Request;
    const res = await POST(req as unknown as never);
    await expectJson(res, { status: 200, body: { success: true } });
    expect(chain.insert).toHaveBeenCalledWith(
      expect.objectContaining({ site_id: null }),
    );
  });

  it("returns 500 when insert fails", async () => {
    mockFrom.mockReturnValueOnce(chainable({ error: { message: "insert fail" } }));
    const res = await POST(
      createPostRequest("/api/access-history", {
        access_type: "click",
        screen_id: "Home",
        item_id: "abc123",
      }) as unknown as never,
    );
    await expectJson(res, { status: 500, body: { success: false, error: "insert fail" } });
  });
});
