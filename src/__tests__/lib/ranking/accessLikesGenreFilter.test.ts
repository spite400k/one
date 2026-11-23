import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteConfig } from "@/types/siteConfig";

const rpc = vi.fn();
const from = vi.fn();

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    rpc: (...args: unknown[]) => rpc(...args),
    from: (...args: unknown[]) => from(...args),
  },
}));

vi.mock("@/lib/serverCache", () => ({
  createCachedServerFn: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

const site: SiteConfig = {
  id: "kyonyu-av",
  brand: {
    name: "巨乳AVナビ",
    shortName: "巨乳AV",
    logoPath: "/img/x.webp",
    ogImagePath: "/img/x.webp",
    faviconPath: "/favicon.ico",
    iconPath: "/icon.png",
    placeholderPath: "/img/x.webp",
    placeholderSmallPath: "/img/x-sm.webp",
    titleSuffix: "｜巨乳AVナビ",
    description: "desc",
  },
  theme: {
    primary: "#ec4899",
    primaryHover: "#db2777",
    accent: "#f9a8d4",
    background: "#3b1530",
    surface: "#521f42",
  },
  dmm: {
    gridType: "digital_videoa",
    service: "digital",
    floor: "videoa",
    homeIsListing: true,
  },
  filters: {
    defaultGenreNames: ["巨乳"],
    lockGenreFilter: true,
    sidebar: ["makers"],
  },
  features: {
    floors: ["digital_videoa"],
    showActressHub: true,
    showMultiFloorHome: false,
    showGenreIndex: true,
  },
};

function chainGenreResolve(data: unknown) {
  return {
    select: () => ({
      eq: () => ({
        eq: () => ({
          in: async () => ({ data, error: null }),
        }),
      }),
    }),
  };
}

function chainSelect(data: unknown) {
  return {
    select: () => ({
      in: async () => ({ data, error: null }),
    }),
  };
}

describe("access likes genre filter", () => {
  beforeEach(() => {
    rpc.mockReset();
    from.mockReset();
  });

  it("filterAccessLikesByGenreNames drops non-matching and slices", async () => {
    const { filterAccessLikesByGenreNames } = await import(
      "@/lib/ranking/accessLikesRanking"
    );
    const filtered = filterAccessLikesByGenreNames(
      [
        {
          content_id: "1",
          title: "a",
          price: 1,
          count: 10,
          service: "digital",
          floor: "videoa",
          genres: ["巨乳"],
        },
        {
          content_id: "2",
          title: "b",
          price: 1,
          count: 9,
          service: "digital",
          floor: "videoa",
          genres: ["人妻"],
        },
        {
          content_id: "3",
          title: "c",
          price: 1,
          count: 8,
          service: "digital",
          floor: "videoa",
          genres: null,
        },
      ],
      ["巨乳"],
      30,
    );
    expect(filtered.map((i) => i.content_id)).toEqual(["1"]);
  });

  it("passes p_genre_ids to RPC when genre ids resolve", async () => {
    from.mockImplementation((table: string) => {
      if (table === "mst_genre_sort") {
        return chainGenreResolve([{ genre_id: 20, genres_name: "巨乳" }]);
      }
      return chainSelect([]);
    });
    rpc.mockResolvedValue({
      data: [
        {
          content_id: "keep",
          title: "巨乳作",
          price: 100,
          count: 5,
          service: "digital",
          floor: "videoa",
          genre_ids: [20],
        },
      ],
      error: null,
    });

    const { fetchSiteAccessLikesRanking } = await import(
      "@/lib/ranking/accessLikesRanking"
    );

    const items = await fetchSiteAccessLikesRanking("access", {
      limit: 30,
      config: site,
    });

    expect(rpc).toHaveBeenCalledWith(
      "get_access_ranking_service_floor",
      expect.objectContaining({
        p_service: "digital",
        p_floor: "videoa",
        p_limit: 30,
        p_genre_ids: [20],
      }),
    );
    expect(items.map((i) => i.content_id)).toEqual(["keep"]);
  });

  it("falls back to over-fetch + name filter when genre ids cannot resolve", async () => {
    from.mockImplementation((table: string) => {
      if (table === "mst_genre_sort") {
        return chainGenreResolve([]);
      }
      return chainSelect([
        { content_id: "keep", genres: ["巨乳"], genre_ids: null },
        { content_id: "drop", genres: ["人妻"], genre_ids: null },
      ]);
    });
    rpc.mockResolvedValue({
      data: [
        {
          content_id: "keep",
          title: "巨乳作",
          price: 100,
          count: 5,
          service: "digital",
          floor: "videoa",
        },
        {
          content_id: "drop",
          title: "別作",
          price: 100,
          count: 4,
          service: "digital",
          floor: "videoa",
        },
      ],
      error: null,
    });

    const { fetchSiteAccessLikesRanking, ACCESS_LIKES_GENRE_FETCH_LIMIT } =
      await import("@/lib/ranking/accessLikesRanking");

    const items = await fetchSiteAccessLikesRanking("access", {
      limit: 30,
      config: site,
    });

    expect(rpc).toHaveBeenCalledWith(
      "get_access_ranking_service_floor",
      expect.objectContaining({
        p_limit: ACCESS_LIKES_GENRE_FETCH_LIMIT,
      }),
    );
    expect(items.map((i) => i.content_id)).toEqual(["keep"]);
  });

  it("does not over-fetch when site has no genre axis", async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const floorOnly = {
      ...site,
      filters: { ...site.filters, defaultGenreNames: [] as string[] },
    };

    const { fetchSiteAccessLikesRanking } = await import(
      "@/lib/ranking/accessLikesRanking"
    );

    await fetchSiteAccessLikesRanking("access", {
      limit: 30,
      config: floorOnly,
    });

    expect(rpc).toHaveBeenCalledWith(
      "get_access_ranking_service_floor",
      expect.objectContaining({ p_limit: 30 }),
    );
    expect(from).not.toHaveBeenCalled();
  });
});
