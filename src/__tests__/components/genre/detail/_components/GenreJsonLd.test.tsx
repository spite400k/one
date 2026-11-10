"use client";
import { describe, expect, it } from "vitest";
import { render } from "@/test/render";
import GenreDetailJsonLd from "@/components/genre/detail/_components/GenreJsonLd";

describe("GenreDetailJsonLd", () => {
  it("renders ItemList JSON-LD in initial HTML script tag", () => {
    render(
      <GenreDetailJsonLd
        floor="videoa"
        genre={{ genre_id: 42, genres_name: "巨乳" }}
      />,
    );

    const script = document.getElementById("genre-detail-json-ld");
    expect(script?.tagName).toBe("SCRIPT");
    expect(script).toHaveAttribute("type", "application/ld+json");
    expect(script).not.toHaveAttribute("data-nscript");

    const jsonLd = JSON.parse(script?.innerHTML ?? "");
    expect(jsonLd["@type"]).toBe("ItemList");
    expect(jsonLd.itemListElement[0].name).toBe("巨乳");
    expect(jsonLd.itemListElement[0].url).toContain("/videoa/genre/42");
  });
});
