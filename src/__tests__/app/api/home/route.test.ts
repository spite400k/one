import { beforeEach, describe, expect, it, vi } from "vitest";
import { expectJson } from "@/__tests__/helpers/api";

const fetchHomeDataMock = vi.fn();
vi.mock("@/lib/fetchHomeData", () => ({
  fetchHomeData: (...args: unknown[]) => fetchHomeDataMock(...args),
}));

import { GET } from "@/app/api/home/route";

describe("GET /api/home", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns home data with cache headers", async () => {
    fetchHomeDataMock.mockResolvedValueOnce({ videoa: [{ content_id: "abc123" }] });
    const res = await GET();
    await expectJson(res, { status: 200, body: { videoa: [{ content_id: "abc123" }] } });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=60");
  });

  it("returns 500 when fetch fails", async () => {
    fetchHomeDataMock.mockRejectedValueOnce(new Error("boom"));
    const res = await GET();
    await expectJson(res, {
      status: 500,
      body: { error: "Failed to fetch items" },
    });
  });
});
