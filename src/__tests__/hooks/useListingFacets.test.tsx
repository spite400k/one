import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useListingFacets } from "@/hooks/useListingFacets";

describe("useListingFacets", () => {
  it("keeps initial empty facets until API returns candidates", () => {
    const { result } = renderHook(() =>
      useListingFacets({
        genres: [],
        makers: [],
        series: [],
        actresses: [],
        directors: [],
      }),
    );

    expect(result.current.facets.makers).toEqual([]);

    act(() => {
      result.current.mergeFacetsFromResult({
        genres: ["巨乳"],
        makers: ["SOD"],
        series: [],
        actresses: [],
        directors: [],
      });
    });

    expect(result.current.facets).toEqual({
      genres: ["巨乳"],
      makers: ["SOD"],
      series: [],
      actresses: [],
      directors: [],
    });
  });

  it("does not wipe existing facets with an empty API payload", () => {
    const { result } = renderHook(() =>
      useListingFacets({
        genres: ["巨乳"],
        makers: ["SOD"],
        series: [],
        actresses: [],
        directors: [],
      }),
    );

    act(() => {
      result.current.mergeFacetsFromResult({
        genres: [],
        makers: [],
        series: [],
        actresses: [],
        directors: [],
      });
    });

    expect(result.current.facets.makers).toEqual(["SOD"]);
  });
});
