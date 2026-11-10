import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPostRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

const syncLikeCountMock = vi.fn();
vi.mock("@/lib/likeCount", () => ({
  syncLikeCount: (...args: unknown[]) => syncLikeCountMock(...args),
}));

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

import { POST } from "@/app/api/like/delete/route";

describe("POST /api/like/delete", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    checkRateLimitMock.mockReturnValue(true);
  });

  it("returns 429 when rate limited", async () => {
    checkRateLimitMock.mockReturnValueOnce(false);
    const res = await POST(createPostRequest("/api/like/delete", { contentId: "abc123" }));
    await expectJson(res, { status: 429, body: { error: "Too many requests" } });
  });

  it("returns 400 for invalid contentId", async () => {
    const res = await POST(createPostRequest("/api/like/delete", { contentId: "_" }));
    await expectJson(res, { status: 400, body: { error: "Invalid contentId" } });
  });

  it("deletes by user id when provided", async () => {
    syncLikeCountMock.mockResolvedValueOnce(2);
    mockFrom.mockReturnValueOnce(chainable({ error: null }));
    const res = await POST(createPostRequest("/api/like/delete", { contentId: "abc123", userId: "u1" }));
    await expectJson(res, { status: 200, body: { ok: true, count: 2 } });
    const query = mockFrom.mock.results[0].value as Record<string, ReturnType<typeof vi.fn>>;
    expect(query.eq.mock.calls.some((args) => args[0] === "user_id" && args[1] === "u1")).toBe(true);
  });

  it("returns 500 when delete fails", async () => {
    mockFrom.mockReturnValueOnce(chainable({ error: { message: "delete fail" } }));
    const res = await POST(createPostRequest("/api/like/delete", { contentId: "abc123" }));
    expect(res.status).toBe(500);
  });
});
