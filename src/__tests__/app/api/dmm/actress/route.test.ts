import { beforeEach, describe, it, vi } from "vitest";
import { expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/dmm/actress/route";

describe("GET /api/dmm/actress", () => {
  const env = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.SUPABASE_SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
  });

  it("returns paginated actresses", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: [{ actress_id: 1, name: "A" }], error: null, status: 200 }),
    );
    const res = await GET(new Request("http://localhost/api/dmm/actress?page=1&hits=30"));
    await expectJson(res, {
      status: 200,
      body: {
        items: [{ actress_id: 1, name: "A", image_url: "/api/dmm/actress/1/image" }],
        hasMore: false,
        total: 1,
      },
    });
  });

  it("returns 500 when env missing", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    const res = await GET(new Request("http://localhost/api/dmm/actress"));
    await expectJson(res, { status: 500, body: { error: "Supabase configuration missing" } });
  });

  it("returns 500 on supabase error and catch error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" }, status: 500 }));
    const res1 = await GET(new Request("http://localhost/api/dmm/actress"));
    await expectJson(res1, { status: 500, body: { error: "Failed to fetch actresses" } });
    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res2 = await GET(new Request("http://localhost/api/dmm/actress"));
    await expectJson(res2, { status: 500, body: { error: "Internal server error" } });
  });

  it("handles non-Error thrown value", async () => {
    mockFrom.mockImplementationOnce(() => {
      throw "string error";
    });
    const res = await GET(new Request("http://localhost/api/dmm/actress"));
    await expectJson(res, { status: 500, body: { error: "Internal server error" } });
  });
});
