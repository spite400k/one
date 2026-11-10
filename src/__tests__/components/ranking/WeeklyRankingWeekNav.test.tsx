"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import WeeklyRankingWeekNav from "@/components/ranking/WeeklyRankingWeekNav";

describe("WeeklyRankingWeekNav", () => {
  it("renders active prev/next links", () => {
    render(
      <WeeklyRankingWeekNav
        floor="videoa"
        weekLabel="8月2週目"
        prevDate="2026-w32"
        nextDate="2026-w34"
      />,
    );

    expect(screen.getByRole("link", { name: "← 前週" })).toHaveAttribute(
      "href",
      "/ranking/videoa/weekly/2026-w32",
    );
    expect(screen.getByRole("link", { name: "次週 →" })).toHaveAttribute(
      "href",
      "/ranking/videoa/weekly/2026-w34",
    );
    expect(screen.getByText("8月2週目")).toBeInTheDocument();
  });

  it("renders disabled placeholders when neighbors are missing", () => {
    render(
      <WeeklyRankingWeekNav
        floor="videoc"
        weekLabel="8月2週目"
        prevDate={null}
        nextDate={null}
      />,
    );

    expect(screen.getByText("← 前週なし")).toBeInTheDocument();
    expect(screen.getByText("次週なし →")).toBeInTheDocument();
  });
});
