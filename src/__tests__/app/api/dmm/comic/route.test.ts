import { beforeEach, describe, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

const listMock = vi.fn();
const getPublicUrlMock = vi.fn((p: string) => ({ data: { publicUrl: `https://cdn/${p}` } }));
mockStorageFrom.mockReturnValue({ list: listMock, getPublicUrl: getPublicUrlMock });

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/dmm/comic/route";

describe("GET /api/dmm/comic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStorageFrom.mockReturnValue({ list: listMock, getPublicUrl: getPublicUrlMock });
  });

  it("returns 400 for missing params", async () => {
    const res = await GET(createGetRequest("/api/dmm/comic"));
    expect(res.status).toBe(400);
  });

  it("returns 400 for invalid values", async () => {
    const res = await GET(createGetRequest("/api/dmm/comic?floor=bad&contentId=_"));
    expect(res.status).toBe(400);
  });

  it("returns empty images", async () => {
    listMock.mockResolvedValueOnce({ data: [], error: null });
    const res = await GET(createGetRequest("/api/dmm/comic?floor=comic&contentId=abc123"));
    await expectJson(res, { status: 200, body: { images: [] } });
  });

  it("returns filtered image urls", async () => {
    listMock.mockResolvedValueOnce({
      data: [{ name: "b.webp" }, { name: "a.jpg" }, { name: "x.txt" }],
      error: null,
    });
    const res = await GET(createGetRequest("/api/dmm/comic?floor=comic&contentId=abc123"));
    await expectJson(res, {
      status: 200,
      body: {
        images: ["https://cdn/comic/abc123/a.jpg", "https://cdn/comic/abc123/b.webp"],
      },
    });
  });

  it("returns 500 for storage errors and thrown exceptions", async () => {
    listMock.mockResolvedValueOnce({ data: null, error: { message: "bad" } });
    const res1 = await GET(createGetRequest("/api/dmm/comic?floor=comic&contentId=abc123"));
    expect(res1.status).toBe(500);
    listMock.mockRejectedValueOnce(new Error("down"));
    const res2 = await GET(createGetRequest("/api/dmm/comic?floor=comic&contentId=abc123"));
    expect(res2.status).toBe(500);
  });
});
