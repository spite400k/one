import { describe, expect, it } from "vitest";
import "@/__tests__/helpers/supabaseMock";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseMock";
import { fetchHomeData } from "@/lib/fetchHomeData";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("fetchHomeData", () => {
  it("fetches items for all home floors", async () => {
    mockFrom.mockReturnValue(
      chainable({
        data: [makeDMMItem()],
        error: null,
      }),
    );

    const data = await fetchHomeData();
    expect(data.videoa).toHaveLength(1);
    expect(data.videoc).toHaveLength(1);
    expect(data.comic).toHaveLength(1);
    expect(data.digital_doujin).toHaveLength(1);
    expect(mockFrom).toHaveBeenCalledWith("vw_posted_dmm_items");
  });

  it("throws on supabase error", async () => {
    mockFrom.mockReturnValue(chainable({ data: null, error: new Error("db") }));
    await expect(fetchHomeData()).rejects.toThrow("db");
  });
});
