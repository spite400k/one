import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/works/related/route";

describe("GET /api/works/related", () => {
  const prevSiteId = process.env.SITE_ID;
  const prevPublicSiteId = process.env.NEXT_PUBLIC_SITE_ID;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SITE_ID = "kyonyu-av";
    delete process.env.NEXT_PUBLIC_SITE_ID;
  });

  afterEach(() => {
    if (prevSiteId === undefined) delete process.env.SITE_ID;
    else process.env.SITE_ID = prevSiteId;
    if (prevPublicSiteId === undefined) delete process.env.NEXT_PUBLIC_SITE_ID;
    else process.env.NEXT_PUBLIC_SITE_ID = prevPublicSiteId;
  });

  it("returns 400 when params missing", async () => {
    const res = await GET(createGetRequest("/api/works/related"));
    await expectJson(res, { status: 400, body: { error: "Missing query parameters" } });
  });

  it("returns 400 for invalid floor", async () => {
    const res = await GET(
      createGetRequest("/api/works/related?type=genre&value=巨乳&excludeId=e&floor=nope"),
    );
    await expectJson(res, { status: 400, body: { error: "Invalid floor" } });
  });

  it("returns 403 when floor is not allowed for site", async () => {
    const res = await GET(
      createGetRequest(
        "/api/works/related?type=genre&value=巨乳&excludeId=e&floor=digital_doujin",
      ),
    );
    await expectJson(res, {
      status: 403,
      body: { error: "Floor not allowed for this site" },
    });
  });

  it("supports all type filters with site floor and default genres", async () => {
    const types = ["actress", "series", "genre", "maker", "label"] as const;
    for (const t of types) {
      const chain = chainable({ data: [{ id: 1 }], error: null });
      const res = await GET(
        createGetRequest(
          `/api/works/related?type=${t}&value=v&excludeId=e&floor=videoa`,
        ),
      );
      await expectJson(res, { status: 200, body: { data: [{ id: 1 }] } });
      expect(chain.eq).toHaveBeenCalledWith("service", "digital");
      expect(chain.eq).toHaveBeenCalledWith("floor", "videoa");
      expect(chain.overlaps).toHaveBeenCalledWith("genres", ["巨乳"]);
      if (t === "genre") {
        expect(chain.contains).toHaveBeenCalledWith("genres", ["v"]);
      }
    }
  });

  it("falls back to site.dmm.floor when floor param omitted", async () => {
    const chain = chainable({ data: [], error: null });
    const res = await GET(
      createGetRequest("/api/works/related?type=series&value=x&excludeId=e"),
    );
    await expectJson(res, { status: 200, body: { data: [] } });
    expect(chain.eq).toHaveBeenCalledWith("floor", "videoa");
  });

  it("scopes hololive-doujin genre related by site genres and floor", async () => {
    process.env.SITE_ID = "hololive-doujin";
    const chain = chainable({ data: [{ content_id: "d_1" }], error: null });
    const res = await GET(
      createGetRequest(
        "/api/works/related?type=genre&value=%E6%96%AD%E9%9D%A2%E5%9B%B3%E3%81%82%E3%82%8A&excludeId=d_x&floor=digital_doujin",
      ),
    );
    await expectJson(res, { status: 200, body: { data: [{ content_id: "d_1" }] } });
    expect(chain.eq).toHaveBeenCalledWith("service", "doujin");
    expect(chain.eq).toHaveBeenCalledWith("floor", "digital_doujin");
    expect(chain.overlaps).toHaveBeenCalledWith("genres", ["ホロライブ", "VTuber"]);
    expect(chain.contains).toHaveBeenCalledWith("genres", ["断面図あり"]);
  });

  it("returns 500 on supabase error", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: { message: "db fail" } }));
    const res = await GET(
      createGetRequest("/api/works/related?type=series&value=x&floor=videoa"),
    );
    await expectJson(res, { status: 500, body: { error: "db fail" } });
  });
});
