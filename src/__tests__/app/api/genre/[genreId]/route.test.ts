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

import { GET } from "@/app/api/genre/[genreId]/route";

describe("GET /api/genre/[genreId]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when genreId missing", async () => {
    const res = await GET(createGetRequest("/api/genre/") as unknown as never, {
      params: Promise.resolve({ genreId: "" }),
    });
    await expectJson(res, { status: 400, body: { error: "Invalid genreId" } });
  });

  it("returns genre", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: { genre_id: 1, genres_name: "g", genre_ruby: null }, error: null }));
    const res = await GET(createGetRequest("/api/genre/1") as unknown as never, {
      params: Promise.resolve({ genreId: "1" }),
    });
    await expectJson(res, { status: 200, body: { genre_id: 1, genres_name: "g", genre_ruby: null } });
  });

  it("returns 500 on error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" } }));
    const res = await GET(createGetRequest("/api/genre/1") as unknown as never, {
      params: Promise.resolve({ genreId: "1" }),
    });
    await expectJson(res, { status: 500, body: { error: "Internal Server Error" } });
  });
});
