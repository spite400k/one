import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import HomeKeywordLinks from "@/components/home/HomeKeywordLinks";

describe("HomeKeywordLinks", () => {
  it("exposes actress and genre entry links before floor listings", () => {
    render(<HomeKeywordLinks />);
    const links = screen.getAllByRole("link");
    const hrefs = links.map((link) => link.getAttribute("href"));

    expect(hrefs[0]).toBe("/actress");
    expect(hrefs).toContain("/digital_doujin/genre/weekly");
    expect(hrefs).toContain("/comic/genre/weekly");
    expect(hrefs).toContain("/videoa");
    expect(hrefs).toContain("/ranking/videoa/weekly");
    expect(screen.getByRole("link", { name: "女優名で探す" })).toHaveAttribute(
      "href",
      "/actress",
    );
    expect(links.length).toBeGreaterThanOrEqual(3);
  });
});
