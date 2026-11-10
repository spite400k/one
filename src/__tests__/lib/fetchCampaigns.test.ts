import { describe, expect, it, vi } from "vitest";

const getManualCampaigns = vi.fn();

vi.mock("@/lib/manualCampaigns", () => ({
  getManualCampaigns: (...args: unknown[]) => getManualCampaigns(...args),
}));

import { fetchManualCampaigns } from "@/lib/fetchCampaigns";

describe("fetchManualCampaigns", () => {
  it("delegates to getManualCampaigns", async () => {
    getManualCampaigns.mockResolvedValueOnce([{ id: 1 }]);
    const rows = await fetchManualCampaigns({ service: "digital" });
    expect(rows).toEqual([{ id: 1 }]);
    expect(getManualCampaigns).toHaveBeenCalledWith({ service: "digital" });
  });
});
