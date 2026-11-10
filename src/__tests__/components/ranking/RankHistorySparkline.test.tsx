"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import RankHistorySparkline from "@/components/ranking/RankHistorySparkline";

describe("RankHistorySparkline", () => {
  it("returns null for single entry", () => {
    const { container } = render(
      <RankHistorySparkline
        entries={[{ content_id: "a", year: 2026, week: 10, rank: 3 }]}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders sparkline and text for multiple weeks", () => {
    render(
      <RankHistorySparkline
        entries={[
          { content_id: "a", year: 2026, week: 8, rank: 8 },
          { content_id: "a", year: 2026, week: 9, rank: 5 },
          { content_id: "a", year: 2026, week: 10, rank: 3 },
        ]}
      />,
    );
    expect(screen.getByText("8 → 5 → 3")).toBeInTheDocument();
    expect(screen.getByLabelText(/直近3週の順位/)).toBeInTheDocument();
  });
});
