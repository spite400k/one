import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";

const getManualCampaignsMock = vi.fn();
vi.mock("@/lib/manualCampaigns", () => ({
  getManualCampaigns: (...args: unknown[]) => getManualCampaignsMock(...args),
}));

import { GET } from "@/app/api/campaigns/manual/list/route";

describe("GET /api/campaigns/manual/list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns manual campaigns with filters", async () => {
    getManualCampaignsMock.mockResolvedValueOnce([{ id: 1, title: "x", feature_url: "https://www.dmm.co.jp/" }]);
    const res = await GET(createGetRequest("/api/campaigns/manual/list?service=digital&floor=videoa"));
    await expectJson(res, { status: 200, body: [{ id: 1, title: "x", feature_url: "https://www.dmm.co.jp/" }] });
    expect(getManualCampaignsMock).toHaveBeenCalledWith({ service: "digital", floor: "videoa" });
  });

  it("passes undefined when params missing", async () => {
    getManualCampaignsMock.mockResolvedValueOnce([]);
    const res = await GET(createGetRequest("/api/campaigns/manual/list"));
    await expectJson(res, { status: 200, body: [] });
    expect(getManualCampaignsMock).toHaveBeenCalledWith({ service: undefined, floor: undefined });
  });

  it("returns 500 when service throws", async () => {
    getManualCampaignsMock.mockRejectedValueOnce(new Error("err"));
    const res = await GET(createGetRequest("/api/campaigns/manual/list"));
    await expectJson(res, { status: 500, body: { error: "Failed to fetch campaigns" } });
  });
});
