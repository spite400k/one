import { describe, expect, it } from "vitest";
import "@/__tests__/helpers/supabaseMock";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseMock";
import { fetchAutoCampaigns } from "@/lib/fetchAutoCampaigns";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("fetchAutoCampaigns", () => {
  it("categorizes campaigns and sorts groups", async () => {
    const now = new Date();
    const past = new Date(now.getTime() - 86_400_000).toISOString();
    const future = new Date(now.getTime() + 86_400_000 * 30).toISOString();
    const ended = new Date(now.getTime() - 86_400_000 * 10).toISOString();

    mockFrom.mockReturnValue(
      chainable({
        data: [
          {
            ...makeDMMItem({
              campaign_title: "Sale A",
              price: 200,
              discount_percent: 30,
            }),
            campaign_date_begin: past,
            campaign_date_end: future,
          },
          {
            ...makeDMMItem({
              campaign_title: "Sale A",
              price: 100,
              discount_percent: 30,
            }),
            campaign_date_begin: past,
            campaign_date_end: future,
          },
          {
            ...makeDMMItem({ campaign_title: "Upcoming", discount_percent: 10 }),
            campaign_date_begin: future,
            campaign_date_end: null,
          },
          {
            ...makeDMMItem({ campaign_title: "Ended", discount_percent: 5 }),
            campaign_date_begin: past,
            campaign_date_end: ended,
          },
          {
            ...makeDMMItem({ campaign_title: "No category" }),
            campaign_date_begin: null,
            campaign_date_end: null,
          },
          {
            ...makeDMMItem({ campaign_title: "Closing null end" }),
            campaign_date_begin: past,
            campaign_date_end: null,
          },
        ],
        error: null,
      }),
    );

    const data = await fetchAutoCampaigns();
    expect(data.ongoingDiscount.length).toBeGreaterThan(0);
    expect(data.upcoming.length).toBeGreaterThan(0);
    expect(data.ended.length).toBeGreaterThan(0);
    expect(data.ongoingClosing.length).toBeGreaterThan(0);
    expect(mockFrom).toHaveBeenCalledWith("vw_posted_dmm_items_campaign");
    const firstGroup = data.ongoingDiscount[0];
    expect(firstGroup.campaigns[0].items[0].price).toBeLessThanOrEqual(
      firstGroup.campaigns[0].items.at(-1)?.price ?? 0,
    );
  });

  it("throws when supabase returns error", async () => {
    mockFrom.mockReturnValue(chainable({ data: null, error: new Error("db") }));
    await expect(fetchAutoCampaigns()).rejects.toThrow("Failed to fetch auto campaigns");
  });

  it("throws when data is null without error", async () => {
    mockFrom.mockReturnValue(chainable({ data: null, error: null }));
    await expect(fetchAutoCampaigns()).rejects.toThrow("Failed to fetch auto campaigns");
  });

  it("sorts ongoingClosing with mixed null end dates", async () => {
    const now = new Date();
    const past = new Date(now.getTime() - 86_400_000).toISOString();

    mockFrom.mockReturnValue(
      chainable({
        data: [
          {
            ...makeDMMItem({ campaign_title: "Open", discount_percent: 20 }),
            campaign_date_begin: past,
            campaign_date_end: null,
          },
          {
            ...makeDMMItem({ campaign_title: "Soon", discount_percent: 20 }),
            campaign_date_begin: past,
            campaign_date_end: "2099-01-01",
          },
          {
            ...makeDMMItem({ campaign_title: "Later", discount_percent: 20 }),
            campaign_date_begin: past,
            campaign_date_end: "2099-12-01",
          },
        ],
        error: null,
      }),
    );

    const data = await fetchAutoCampaigns();
    expect(data.ongoingClosing.map((g) => g.campaign_date_end)).toEqual([
      "2099-01-01",
      "2099-12-01",
      null,
    ]);
  });
});
