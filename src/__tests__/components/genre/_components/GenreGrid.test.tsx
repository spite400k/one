"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import GenreGrid from "@/components/genre/_components/GenreGrid";

describe("GenreGrid", () => {
  const block = (sort: number) => ({
    genre: { genre_id: sort, genres_name: `g${sort}`, sort, genre_ruby: null },
    items: [{ content_id: `c${sort}`, title: `t${sort}`, image_small_url: "/x.jpg", image_large_url: "/x.jpg", release_date: "2020-01-01", genre_ids: [1] }],
  });

  it("renders top3 description and links", () => {
    render(<GenreGrid category="videoa" genres={[block(1), block(4)]} />);
    expect(screen.getByText(/現在もっとも人気/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /g1のジャンルをもっと見る/ })).toHaveAttribute(
      "href",
      "/videoa/genre/1",
    );
  });

  it("renders non-top genre without description", () => {
    render(<GenreGrid category="comic" genres={[block(4)]} />);
    expect(screen.queryByText(/現在もっとも人気/)).not.toBeInTheDocument();
  });

  it("renders horizontal layout for videoc", () => {
    const { container } = render(
      <GenreGrid category="videoc" genres={[block(1)]} itemLayout="horizontal" />
    );
    expect(container.querySelector(".overflow-x-auto")).toBeTruthy();
  });
});
