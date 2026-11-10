import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import StoriesRow from "@/components/home/StoriesRow";

describe("StoriesRow", () => {
  it("includes DMM premium entry", () => {
    render(<StoriesRow />);
    const premium = screen.getByRole("link", { name: /プレミアム/ });
    expect(premium).toHaveAttribute("href", "/dmm-premium");
  });

  it("leads with actress and genre hubs before amateur", () => {
    render(<StoriesRow />);
    const hrefs = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));

    expect(hrefs[0]).toBe("/actress");
    expect(hrefs.indexOf("/actress")).toBeLessThan(hrefs.indexOf("/videoc"));
    expect(hrefs.indexOf("/videoa/genre/weekly")).toBeLessThan(
      hrefs.indexOf("/videoc"),
    );
    expect(hrefs.indexOf("/digital_doujin/genre/weekly")).toBeLessThan(
      hrefs.indexOf("/videoc"),
    );
    expect(hrefs.indexOf("/comic/genre/weekly")).toBeLessThan(
      hrefs.indexOf("/videoc"),
    );
    expect(hrefs.at(-1)).toBe("/videoc");
  });

  it("includes actress and genre weekly hubs for crawl diffusion", () => {
    render(<StoriesRow />);
    expect(screen.getByRole("link", { name: /女優$/ })).toHaveAttribute(
      "href",
      "/actress",
    );
    expect(screen.getByRole("link", { name: /ジャンル/ })).toHaveAttribute(
      "href",
      "/videoa/genre/weekly",
    );
    expect(screen.getByRole("link", { name: /同人G/ })).toHaveAttribute(
      "href",
      "/digital_doujin/genre/weekly",
    );
    expect(screen.getByRole("link", { name: /コミG/ })).toHaveAttribute(
      "href",
      "/comic/genre/weekly",
    );
  });
});
