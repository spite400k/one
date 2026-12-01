import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@/test/render";
import FloorListingClient from "@/components/listing/FloorListingClient";
import { fetchItems } from "@/lib/fetchItem";

vi.mock("@/lib/fetchItem", () => ({
  fetchItems: vi.fn(),
}));

vi.mock("@/components/ItemGrid", () => ({
  default: ({ type }: { type: string }) => (
    <div data-testid="item-grid" data-type={type} />
  ),
}));

vi.mock("@/components/common/FilterSidebar", () => ({
  default: ({
    hideGenres,
    lockedGenreLabels,
  }: {
    hideGenres?: boolean;
    lockedGenreLabels?: string[];
  }) => (
    <div
      data-testid="filter-sidebar"
      data-hide-genres={String(!!hideGenres)}
      data-locked={lockedGenreLabels?.join(",") ?? ""}
    />
  ),
}));

const emptyResult = {
  items: [],
  genres: [],
  makers: [],
  series: [],
  actresses: [],
  directors: [],
  hasMore: false,
};

describe("FloorListingClient", () => {
  beforeEach(() => {
    vi.mocked(fetchItems).mockReset();
    vi.mocked(fetchItems).mockResolvedValue(emptyResult);
  });

  it("fetches with the given gridType (videoc)", async () => {
    render(
      <FloorListingClient
        gridType="digital_videoc"
        initialVideos={[]}
        genres={[]}
        makers={[]}
        series={[]}
      />,
    );

    await waitFor(() => {
      expect(fetchItems).toHaveBeenCalledWith(
        "digital_videoc",
        expect.objectContaining({
          genres: ["巨乳"],
          page: 1,
          limit: 30,
        }),
      );
    });
    expect(screen.getByTestId("item-grid")).toHaveAttribute(
      "data-type",
      "digital_videoc",
    );
  });

  it("fetches with digital_videoa when that gridType is passed", async () => {
    render(
      <FloorListingClient
        gridType="digital_videoa"
        initialVideos={[]}
        genres={[]}
        makers={[]}
        series={[]}
      />,
    );

    await waitFor(() => {
      expect(fetchItems).toHaveBeenCalledWith(
        "digital_videoa",
        expect.objectContaining({ genres: ["巨乳"] }),
      );
    });
  });

  it("fetches with doujin_digital_doujin when that gridType is passed", async () => {
    render(
      <FloorListingClient
        gridType="doujin_digital_doujin"
        initialVideos={[]}
        genres={[]}
        makers={[]}
        series={[]}
      />,
    );

    await waitFor(() => {
      expect(fetchItems).toHaveBeenCalledWith(
        "doujin_digital_doujin",
        expect.objectContaining({
          genres: ["巨乳"],
          page: 1,
          limit: 30,
        }),
      );
    });
    expect(screen.getByTestId("item-grid")).toHaveAttribute(
      "data-type",
      "doujin_digital_doujin",
    );
  });

  it("locks genre filter UI from site config", async () => {
    render(
      <FloorListingClient
        gridType="digital_videoa"
        initialVideos={[]}
        genres={["巨乳", "人妻・主婦"]}
        makers={[]}
        series={[]}
      />,
    );

    await waitFor(() => expect(fetchItems).toHaveBeenCalled());
    const sidebar = screen.getByTestId("filter-sidebar");
    expect(sidebar).toHaveAttribute("data-hide-genres", "true");
    expect(sidebar).toHaveAttribute("data-locked", "巨乳");
  });
});
