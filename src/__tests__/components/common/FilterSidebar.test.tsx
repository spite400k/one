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

    fireEvent.click(screen.getAllByRole("checkbox", { name: "g1" })[0]);
    expect(setSelectedGenres).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "閉じる" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "フィルター" }));
    fireEvent.click(screen.getAllByText("解除")[0]);
    expect(setSelectedGenres).toHaveBeenCalledWith([]);
    expect(screen.queryByRole("button", { name: "閉じる" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "フィルター" }));
    fireEvent.click(screen.getAllByText(/さらに2件表示/)[0]);
    expect(screen.getAllByRole("checkbox", { name: "g12" }).length).toBeGreaterThan(0);
  });

  it("closes drawer when overlay is clicked and notifies parent", () => {
    const onMobileDrawerClosed = vi.fn();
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
        onMobileDrawerClosed={onMobileDrawerClosed}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "フィルター" }));
    fireEvent.click(screen.getByTestId("filter-backdrop"));
    expect(screen.queryByRole("button", { name: "閉じる" })).not.toBeInTheDocument();
    expect(onMobileDrawerClosed).toHaveBeenCalledTimes(1);
  });

  it("keeps desktop sidebar in normal flow with independent scroll styles", () => {
    render(
      <FilterSidebar
        genres={["g1"]}
        makers={[]}
        series={[]}
        selectedGenres={[]}
        selectedMakers={[]}
        selectedSeries={[]}
        setSelectedGenres={() => {}}
        setSelectedMakers={() => {}}
        setSelectedSeries={() => {}}
      />,
    );
    const desktop = screen.getByTestId("filter-sidebar");
    expect(desktop.className).toContain("filter-sidebar-desktop");
    expect(desktop.className).toContain("md:block");
    expect(desktop.className).toContain("hidden");
    expect(desktop.style.maxHeight).toBe("calc(100vh - 8rem)");
    expect(desktop.style.top).toBe("6rem");
    // sticky 追従（md:sticky は CSS に出ないため unprefixed + globals.css）
    expect(desktop.className).toContain("sticky");
    expect(desktop.className).toContain("top-24");
    expect(desktop.className).not.toContain("fixed");

    const mobile = screen.getByTestId("filter-sidebar-mobile");
    expect(mobile.className).toContain("fixed");
    expect(mobile.className).toContain("md:hidden");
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
