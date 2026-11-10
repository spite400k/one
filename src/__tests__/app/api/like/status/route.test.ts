import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/like/status/route";

describe("GET /api/like/status", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 when contentId invalid", async () => {
    const res = await GET(createGetRequest("/api/like/status?contentId=a"));
    await expectJson(res, { status: 400, body: { error: "contentId required" } });
  });

  it("queries by userId when provided", async () => {
    mockFrom
      .mockReturnValueOnce(chainable({ data: { id: 1 }, error: null }))
      .mockReturnValueOnce(chainable({ data: { like_count: 3 }, error: null }));
    const res = await GET(createGetRequest("/api/like/status?contentId=abc123&userId=u1"));
    await expectJson(res, { status: 200, body: { liked: true, count: 3 } });
    const likeQuery = mockFrom.mock.results[0].value as Record<string, ReturnType<typeof vi.fn>>;
    expect(likeQuery.eq.mock.calls.some((args) => args[0] === "user_id" && args[1] === "u1")).toBe(true);
  });

  it("falls back to ip and logs count error", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFrom
      .mockReturnValueOnce(chainable({ data: null, error: { message: "like err" } }))
      .mockReturnValueOnce(chainable({ data: null, error: { message: "count err" } }));
    const res = await GET(createGetRequest("/api/like/status?contentId=abc123"));
    await expectJson(res, { status: 200, body: { liked: false, count: 0 } });
    expect(errSpy).toHaveBeenCalled();
  });
});
