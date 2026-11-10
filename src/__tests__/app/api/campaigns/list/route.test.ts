import { beforeEach, describe, expect, it, vi } from "vitest";
import { expectJson } from "@/__tests__/helpers/api";

const fetchAutoCampaignsMock = vi.fn();
vi.mock("@/lib/fetchAutoCampaigns", () => ({
  fetchAutoCampaigns: (...args: unknown[]) => fetchAutoCampaignsMock(...args),
}));

import { GET } from "@/app/api/campaigns/list/route";

describe("GET /api/campaigns/list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns campaigns", async () => {
    const campaigns = { ongoingDiscount: [], ongoingClosing: [], upcoming: [], ended: [] };
    fetchAutoCampaignsMock.mockResolvedValueOnce(campaigns);
    const res = await GET();
    await expectJson(res, { status: 200, body: { campaigns } });
  });

  it("returns fallback payload on failure", async () => {
    fetchAutoCampaignsMock.mockRejectedValueOnce(new Error("fail"));
    const res = await GET();
    await expectJson(res, {
      status: 500,
      body: {
        error: "Failed to fetch campaigns",
        campaigns: { ongoingDiscount: [], ongoingClosing: [], upcoming: [], ended: [] },
      },
    });
  });
});
