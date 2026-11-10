import { beforeEach, describe, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/works/actor/route";

describe("GET /api/works/actor", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when actor_id missing", async () => {
    const res = await GET(createGetRequest("/api/works/actor"));
    await expectJson(res, { status: 400, body: { error: "actor_id is required" } });
  });

  it("returns 400 when actor_id invalid", async () => {
    const res = await GET(createGetRequest("/api/works/actor?actor_id=x"));
    await expectJson(res, { status: 400, body: { error: "actor_id must be a number" } });
  });

  it("returns data", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: [{ content_id: "abc123" }], error: null }));
    const res = await GET(createGetRequest("/api/works/actor?actor_id=10"));
    await expectJson(res, { status: 200, body: [{ content_id: "abc123" }] });
  });

  it("returns 500 on query error and catch error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" } }));
    const res1 = await GET(createGetRequest("/api/works/actor?actor_id=10"));
    await expectJson(res1, { status: 500, body: { error: "db" } });

    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res2 = await GET(createGetRequest("/api/works/actor?actor_id=10"));
    await expectJson(res2, { status: 500, body: { error: "Unexpected server error" } });
  });
});
