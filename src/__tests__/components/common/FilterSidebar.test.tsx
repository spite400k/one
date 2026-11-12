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
    // モバイルでは選択と同時にドロワーを閉じる
    expect(screen.queryByRole("button", { name: "閉じる" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "フィルター" }));
    fireEvent.click(screen.getAllByText("解除")[0]);
    expect(setSelectedGenres).toHaveBeenCalledWith([]);
    expect(screen.queryByRole("button", { name: "閉じる" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "フィルター" }));
    fireEvent.click(screen.getByText(/さらに2件表示/));
    expect(screen.getByRole("checkbox", { name: "g12" })).toBeInTheDocument();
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

  it("uses sticky independent scroll classes on desktop sidebar", () => {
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
    const aside = screen.getByTestId("filter-sidebar");
    // NewListClient と同じ生成済みユーティリティ（md:sticky / max-md:* は CSS に出ない）
    expect(aside.className).toContain("md:relative");
    expect(aside.className).toContain("md:max-h-[calc(100vh-8rem)]");
    expect(aside.className).toContain("overflow-y-auto");
    expect(aside.className).toContain("md:translate-x-0");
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
