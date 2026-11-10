import { describe, expect, it, vi } from "vitest";
import "@/__tests__/helpers/supabaseMock";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseMock";
import { getManualCampaigns } from "@/lib/manualCampaigns";

describe("getManualCampaigns", () => {
  it("returns filtered active campaigns", async () => {
    chainable({
      data: [
        {
          id: 1,
          title: "OK",
          feature_url: "https://www.dmm.co.jp/campaign/1",
        },
        {
          id: 2,
          title: "Bad URL",
          feature_url: "https://evil.com/x",
        },
      ],
      error: null,
    });

    const rows = await getManualCampaigns({ service: "digital", floor: "videoa" });
    expect(rows).toHaveLength(1);
    expect(rows[0].feature_url).toContain("al.fanza.co.jp");
    expect(rows[0].feature_url).toContain("af_id=test-affiliate-id");
    expect(rows[0].feature_url).toContain(
      encodeURIComponent("https://www.dmm.co.jp/campaign/1"),
    );
    expect(mockFrom).toHaveBeenCalledWith("trn_campaigns");
  });

  it("skips service/floor filter when all", async () => {
    chainable({ data: [], error: null });
    const rows = await getManualCampaigns({ service: "all", floor: "all" });
    expect(rows).toEqual([]);
  });

  it("throws on supabase error", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    chainable({ data: null, error: new Error("db") });
    await expect(getManualCampaigns()).rejects.toThrow("Failed to fetch manual campaigns");
    expect(errorSpy).toHaveBeenCalled();
  });
});
