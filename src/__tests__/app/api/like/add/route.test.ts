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

import { POST } from "@/app/api/like/add/route";

describe("POST /api/like/add", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    checkRateLimitMock.mockReturnValue(true);
  });

  it("returns 429 when rate limited", async () => {
    checkRateLimitMock.mockReturnValueOnce(false);
    const res = await POST(createPostRequest("/api/like/add", { contentId: "abc123" }));
    await expectJson(res, { status: 429, body: { error: "Too many requests" } });
  });

  it("returns 400 for invalid contentId", async () => {
    const res = await POST(createPostRequest("/api/like/add", { contentId: "__" }));
    await expectJson(res, { status: 400, body: { error: "Invalid contentId" } });
  });

  it("returns alreadyLiked branch", async () => {
    syncLikeCountMock.mockResolvedValueOnce(7);
    mockFrom.mockReturnValueOnce(chainable({ data: { id: 1 }, error: null }));
    const res = await POST(createPostRequest("/api/like/add", { contentId: "abc123" }));
    await expectJson(res, { status: 200, body: { ok: true, count: 7, alreadyLiked: true } });
  });

  it("returns 404 when content does not exist", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }));
    const res = await POST(createPostRequest("/api/like/add", { contentId: "abc123" }));
    await expectJson(res, { status: 404, body: { error: "Content not found" } });
  });

  it("returns 500 when insert content fails", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: { content_id: "abc123" }, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "insert content fail" } }));
    const res = await POST(createPostRequest("/api/like/add", { contentId: "abc123" }));
    expect(res.status).toBe(500);
  });

  it("returns 500 when like insert fails", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: { content_id: "abc123" }, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "insert like fail" } }));
    const res = await POST(createPostRequest("/api/like/add", { contentId: "abc123" }));
    expect(res.status).toBe(500);
  });

  it("returns success after insert", async () => {
    syncLikeCountMock.mockResolvedValueOnce(5);
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: null }))
      .mockReturnValueOnce(chainable({ data: { content_id: "abc123" }, error: null }))
      .mockReturnValueOnce(chainable({ data: null, error: null }));
    const res = await POST(createPostRequest("/api/like/add", { contentId: "abc123" }));
    await expectJson(res, { status: 200, body: { ok: true, count: 5 } });
  });
});
