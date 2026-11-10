"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import FilterSidebar from "@/components/common/FilterSidebar";

describe("FilterSidebar", () => {
  it("toggles mobile drawer and updates selection", () => {
    const setSelectedGenres = vi.fn();
    const setSelectedMakers = vi.fn();
    const setSelectedSeries = vi.fn();
    const setSelectedActresses = vi.fn();
    const setSelectedDirectors = vi.fn();

    render(
      <FilterSidebar
        genres={Array.from({ length: 12 }, (_, i) => `g${i + 1}`)}
        makers={["m1"]}
        series={["s1"]}
        actresses={["a1"]}
        directors={["d1"]}
        selectedGenres={["g1"]}
        selectedMakers={[]}
        selectedSeries={[]}
        selectedActresses={[]}
        selectedDirectors={[]}
        setSelectedGenres={setSelectedGenres}
        setSelectedMakers={setSelectedMakers}
        setSelectedSeries={setSelectedSeries}
        setSelectedActresses={setSelectedActresses}
        setSelectedDirectors={setSelectedDirectors}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "フィルター" }));
    expect(screen.getByRole("button", { name: "閉じる" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "g1" }));
    expect(setSelectedGenres).toHaveBeenCalled();
    fireEvent.click(screen.getAllByText("解除")[0]);
    expect(setSelectedGenres).toHaveBeenCalledWith([]);

    fireEvent.click(screen.getByText(/さらに2件表示/));
    expect(screen.getByRole("checkbox", { name: "g12" })).toBeInTheDocument();
    fireEvent.click(screen.getByText("閉じる"));
  });

  it("closes drawer when overlay is clicked", () => {
    render(
      <FilterSidebar
        genres={["g1"]}
        makers={[]}
        series={[]}
        actresses={[]}
        directors={[]}
        selectedGenres={[]}
        selectedMakers={[]}
        selectedSeries={[]}
        selectedActresses={[]}
        selectedDirectors={[]}
        setSelectedGenres={() => {}}
        setSelectedMakers={() => {}}
        setSelectedSeries={() => {}}
        setSelectedActresses={() => {}}
        setSelectedDirectors={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "フィルター" }));
    fireEvent.click(screen.getByTestId("filter-backdrop"));
    expect(screen.queryByRole("button", { name: "閉じる" })).not.toBeInTheDocument();
  });

  it("does not render optional sections when handlers are missing", () => {
    render(
      <FilterSidebar
        genres={[]}
        makers={[]}
        series={[]}
        actresses={["a1"]}
        directors={["d1"]}
        selectedGenres={[]}
        selectedMakers={[]}
        selectedSeries={[]}
        setSelectedGenres={() => {}}
        setSelectedMakers={() => {}}
        setSelectedSeries={() => {}}
      />,
    );
    expect(screen.queryByText("出演女優")).not.toBeInTheDocument();
    expect(screen.queryByText("監督")).not.toBeInTheDocument();
  });
});
