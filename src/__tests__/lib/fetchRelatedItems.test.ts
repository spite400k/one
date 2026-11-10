import { describe, expect, it, vi } from "vitest";
import "@/__tests__/helpers/supabaseMock";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseMock";
import { getRelatedItems } from "@/lib/fetchRelatedItems";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("getRelatedItems", () => {
  it("returns empty for missing item or keywords", async () => {
    expect(await getRelatedItems(null as unknown as ReturnType<typeof makeDMMItem>)).toEqual([]);
    expect(await getRelatedItems(makeDMMItem({ actress: undefined, maker: undefined, series: undefined }))).toEqual([]);
  });

  it("queries supabase with keywords", async () => {
    mockFrom.mockReturnValue(
      chainable({
        data: [makeDMMItem({ content_id: "rel1" })],
        error: null,
      }),
    );

    const items = await getRelatedItems(
      makeDMMItem({
        content_id: "main",
        actress: ["女優A"],
        maker: "MK",
        series: "S",
      }),
    );
    expect(items).toHaveLength(1);
    expect(mockFrom).toHaveBeenCalledWith("trn_dmm_items");
  });

  it("returns empty on error", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFrom.mockReturnValue(chainable({ data: null, error: new Error("db") }));
    const items = await getRelatedItems(makeDMMItem({ actress: ["A"] }));
    expect(items).toEqual([]);
    expect(errorSpy).toHaveBeenCalled();
  });
});
