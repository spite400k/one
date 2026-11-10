"use client";
import { describe, expect, it } from "vitest";
import { render } from "@/test/render";
import GenreJsonLd from "@/components/genre/_components/GenreJsonLd";

describe("GenreJsonLd", () => {
  it("renders ItemList JSON-LD in initial HTML script tag", () => {
    render(
      <GenreJsonLd
        floor="videoa"
        genres={[
          {
            genre: { genre_id: 1, genres_name: "テストジャンル", sort: 1, genre_ruby: null },
            items: [],
          },
        ]}
      />,
    );

    const script = document.getElementById("genre-json-ld");
    expect(script?.tagName).toBe("SCRIPT");
    expect(script).toHaveAttribute("type", "application/ld+json");
    expect(script).not.toHaveAttribute("data-nscript");

    const jsonLd = JSON.parse(script?.innerHTML ?? "");
    expect(jsonLd["@type"]).toBe("ItemList");
    expect(jsonLd.itemListElement[0].name).toBe("テストジャンル");
    expect(jsonLd.itemListElement[0].url).toContain("/videoa/genre/1");
  });
});
