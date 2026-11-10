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

import { GET } from "@/app/api/genre/[genreId]/items/route";

describe("GET /api/genre/[genreId]/items", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 for invalid params", async () => {
    const req = createGetRequest("/api/genre/1/items") as unknown as Request & { nextUrl: URL };
    (req as { nextUrl: URL }).nextUrl = new URL("https://www.fanzaportal.com/api/genre/1/items");
    const res = await GET(req as unknown as never, { params: Promise.resolve({ genreId: "" }) });
    await expectJson(res, { status: 400, body: { error: "Invalid genreId" } });
  });

  it("returns items", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: [{ content_id: "abc123" }], error: null }));
    const req = createGetRequest("/api/genre/1/items?service=ebook&floor=comic") as unknown as Request & { nextUrl: URL };
    (req as { nextUrl: URL }).nextUrl = new URL("https://www.fanzaportal.com/api/genre/1/items?service=ebook&floor=comic");
    const res = await GET(req as unknown as never, { params: Promise.resolve({ genreId: "1" }) });
    await expectJson(res, { status: 200, body: { genreId: "1", items: [{ content_id: "abc123" }] } });
  });

  it("returns 500 when supabase fails", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db" } }));
    const req = createGetRequest("/api/genre/1/items?service=ebook&floor=comic") as unknown as Request & { nextUrl: URL };
    (req as { nextUrl: URL }).nextUrl = new URL("https://www.fanzaportal.com/api/genre/1/items?service=ebook&floor=comic");
    const res = await GET(req as unknown as never, { params: Promise.resolve({ genreId: "1" }) });
    await expectJson(res, { status: 500, body: { error: "Internal Server Error" } });
  });
});
