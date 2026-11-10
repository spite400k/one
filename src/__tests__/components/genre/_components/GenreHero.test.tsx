"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import GenreHero from "@/components/genre/_components/GenreHero";

describe("GenreHero", () => {
  it("renders h1 aligned with genre index page title", async () => {
    render(<GenreHero categoryLabel="動画(AV)" />);
    expect(
      screen.getByRole("heading", { level: 1, name: "動画(AV)人気ジャンル一覧" }),
    ).toBeInTheDocument();
  });

  it("shows weekly ranking source when week is provided", async () => {
    render(
      <GenreHero
        categoryLabel="動画(AV)"
        week={{ year: 2026, week: 8 }}
        source="weekly_ranking"
      />,
    );
    expect(screen.getAllByText(/2026年第08週/).length).toBeGreaterThan(0);
    expect(screen.getByText(/更新: 2026年第08週/)).toBeInTheDocument();
  });
});
