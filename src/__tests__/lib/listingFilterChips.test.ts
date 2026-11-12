import { describe, expect, it, vi } from "vitest";
import { buildListingFilterChipGroups } from "@/lib/listingFilterChips";

describe("buildListingFilterChipGroups", () => {
  it("wires remove and clear handlers", () => {
    const setSelectedMakers = vi.fn();
    const groups = buildListingFilterChipGroups({
      selectedGenres: [],
      selectedMakers: ["SOD", "プレステージ"],
      selectedSeries: [],
      selectedActresses: [],
      selectedDirectors: [],
      setSelectedGenres: vi.fn(),
      setSelectedMakers,
      setSelectedSeries: vi.fn(),
      setSelectedActresses: vi.fn(),
      setSelectedDirectors: vi.fn(),
    });

    const makers = groups.find((g) => g.key === "makers");
    expect(makers?.values).toEqual(["SOD", "プレステージ"]);
    makers?.onRemove("SOD");
    expect(setSelectedMakers).toHaveBeenCalledWith(["プレステージ"]);
    makers?.onClear();
    expect(setSelectedMakers).toHaveBeenCalledWith([]);
  });
});
