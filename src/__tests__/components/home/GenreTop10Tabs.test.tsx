import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import GenreTop10Tabs from "@/components/home/GenreTop10Tabs";
import type { ShowcaseShelf } from "@/components/home/showcase";

const shelves: ShowcaseShelf[] = [
  {
    key: "videoa",
    label: "AV",
    rankingHref: "/ranking/videoa/weekly",
    floorHref: "/videoa",
    genreWeeklyHref: "/videoa/genre/weekly",
    items: [],
  },
  {
    key: "comic",
    label: "コミック",
    rankingHref: "/ranking/comic/weekly",
    floorHref: "/comic",
    genreWeeklyHref: "/comic/genre/weekly",
    items: [],
  },
];

describe("GenreTop10Tabs", () => {
  it("exposes floor, genre weekly, and actress explore links on AV tab", () => {
    render(<GenreTop10Tabs shelves={shelves} />);
    expect(
      screen.getByRole("link", { name: /AVランキングをすべて見る/ })
    ).toHaveAttribute("href", "/ranking/videoa/weekly");
    expect(screen.getByRole("link", { name: /AV一覧/ })).toHaveAttribute(
      "href",
      "/videoa"
    );
    expect(screen.getByRole("link", { name: /ジャンル週間/ })).toHaveAttribute(
      "href",
      "/videoa/genre/weekly"
    );
    expect(screen.getByRole("link", { name: /女優から探す/ })).toHaveAttribute(
      "href",
      "/actress"
    );
  });
});
