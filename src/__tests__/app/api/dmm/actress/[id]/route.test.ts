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

import { GET } from "@/app/api/dmm/actress/[id]/route";

describe("GET /api/dmm/actress/[id]", () => {
  const env = { ...process.env };
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.DMM_API_ID = env.DMM_API_ID;
    process.env.DMM_AFFILIATE_ID = env.DMM_AFFILIATE_ID;
  });

  it("returns 500 when env missing", async () => {
    process.env.DMM_API_ID = "";
    const res = await GET(createGetRequest("/api/dmm/actress/1"));
    await expectJson(res, { status: 500, body: { error: "DMM_API_ID or DMM_AFFILIATE_ID is not set" } });
  });

  it("returns DMM error status", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(new Response("x", { status: 503, statusText: "Unavailable" }));
    const res = await GET(createGetRequest("/api/dmm/actress/1"));
    await expectJson(res, { status: 503, body: { error: "DMM API failed (Unavailable)" } });
  });

  it("merges supabase fields", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: { actress: [{ id: "10", name: "Alice" }] },
        }),
        { status: 200 },
      ),
    );
    mockFrom.mockReturnValueOnce(chainable({ data: [{ actress_id: 10, x_account: "@a", ai_summary: "s", ai_career: null, ai_appeal: null }], error: null }));
    const res = await GET(createGetRequest("/api/dmm/actress/10?age=20"));
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { result: { actress: Array<{ x_account: string }> } };
    expect(body.result.actress[0].x_account).toBe("@a");
  });

  it("returns 500 on fetch exception", async () => {
    vi.spyOn(global, "fetch").mockRejectedValueOnce(new Error("down"));
    const res = await GET(createGetRequest("/api/dmm/actress/1"));
    expect(res.status).toBe(500);
  });

  it("continues when supabase merge query errors", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: { actress: [{ id: "11", name: "Bob" }] },
        }),
        { status: 200 },
      ),
    );
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db fail" } }));
    const res = await GET(createGetRequest("/api/dmm/actress/11"));
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { result: { actress: Array<{ x_account: string | null }> } };
    expect(body.result.actress[0].x_account).toBeNull();
  });

  it("handles empty result and non-numeric age", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: {},
        }),
        { status: 200 },
      ),
    );
    const res = await GET(createGetRequest("/api/dmm/actress/11?age=abc&output=json"));
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { result: { actress: unknown[] } };
    expect(body.result.actress).toEqual([]);
  });
});
