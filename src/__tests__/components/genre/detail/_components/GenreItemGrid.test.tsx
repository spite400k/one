"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import GenreItemGrid from "@/components/genre/detail/_components/GenreItemGrid";

const sampleItem = {
  content_id: "c",
  title: "t",
  image_small_url: "/x.jpg",
  image_large_url: "/x.jpg",
  release_date: "2024-01-01",
  genre_ids: [1],
};

describe("GenreItemGrid", () => {
  it("renders without crash", async () => {
    render(<GenreItemGrid type="videoa" items={[sampleItem]} />);
    expect(document.body).toBeInTheDocument();
  });

  it("renders empty list when items is undefined", () => {
    render(<GenreItemGrid type="videoa" items={undefined} />);
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});
