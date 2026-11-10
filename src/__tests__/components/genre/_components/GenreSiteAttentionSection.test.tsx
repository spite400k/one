"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import GenreSiteAttentionSection from "@/components/genre/_components/GenreSiteAttentionSection";

describe("GenreSiteAttentionSection", () => {
  it("renders site attention genres with pv count", () => {
    render(
      <GenreSiteAttentionSection
        floor="videoa"
        days={7}
        genres={[
          {
            genre_id: 1,
            genres_name: "テストジャンル",
            sort: 1,
            access_count: 120,
            genre_ruby: null,
            items: [
              {
                content_id: "a",
                title: "作品A",
                image_small_url: "",
                image_large_url: "",
                release_date: "",
                genre_ids: [1],
              },
            ],
          },
        ]}
      />
    );

    expect(screen.getByText("👀 当サイトで注目のジャンル")).toBeInTheDocument();
    expect(screen.getByText("テストジャンル")).toBeInTheDocument();
    expect(screen.getByText("120 PV")).toBeInTheDocument();
  });
});
