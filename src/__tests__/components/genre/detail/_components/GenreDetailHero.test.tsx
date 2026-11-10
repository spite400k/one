"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import GenreDetailHero from "@/components/genre/detail/_components/GenreDetailHero";

describe("GenreDetailHero", () => {
  it("renders h1 aligned with genre listing page title", async () => {
    render(<GenreDetailHero categoryLabel="同人誌" genreName="制服とスーツ" />);
    expect(
      screen.getByRole("heading", { level: 1, name: "「制服とスーツ」の同人誌人気・新着作品一覧" }),
    ).toBeInTheDocument();
  });
});
