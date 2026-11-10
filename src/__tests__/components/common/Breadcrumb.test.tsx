"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import Breadcrumb, { buildBreadcrumbSegments } from "@/components/common/Breadcrumb";

describe("buildBreadcrumbSegments", () => {
  it("returns a single segment for one item", () => {
    expect(buildBreadcrumbSegments([{ label: "Only" }])).toEqual([
      { item: { label: "Only" }, isLast: true },
    ]);
  });

  it("does not collapse three or fewer items", () => {
    expect(
      buildBreadcrumbSegments([
        { label: "Home", href: "/" },
        { label: "Category", href: "/cat" },
        { label: "Current" },
      ]),
    ).toEqual([
      { item: { label: "Home", href: "/" }, isLast: false },
      { item: { label: "Category", href: "/cat" }, isLast: false },
      { item: { label: "Current" }, isLast: true },
    ]);
  });

  it("collapses middle items when there are more than three", () => {
    expect(
      buildBreadcrumbSegments([
        { label: "Home", href: "/" },
        { label: "Category", href: "/cat" },
        { label: "Sub", href: "/sub" },
        { label: "Current" },
      ]),
    ).toEqual([
      { item: { label: "Home", href: "/" }, isLast: false },
      { item: { label: "Category", href: "/cat" }, mobileHidden: true, isLast: false },
      { item: { label: "Sub", href: "/sub" }, mobileHidden: true, isLast: false },
      { item: { label: "…" }, mobileOnly: true, isLast: false },
      { item: { label: "Current" }, isLast: true },
    ]);
  });
});

describe("Breadcrumb", () => {
  it("renders links, text items, and separators", () => {
    render(<Breadcrumb items={[{ label: "Top", href: "/" }, { label: "Now" }]} />);
    expect(screen.getByRole("link", { name: "Top" })).toHaveAttribute("href", "/");
    expect(screen.getByText("Now")).toBeInTheDocument();
    expect(screen.getByText("/")).toBeInTheDocument();
  });

  it("renders ellipsis when there are more than three items", () => {
    render(
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Category", href: "/cat" },
          { label: "Sub", href: "/sub" },
          { label: "Current" },
        ]}
      />,
    );

    expect(screen.getByText("…")).toBeInTheDocument();
    expect(screen.getByText("Category").closest("li")).toHaveClass("hidden");
    expect(screen.getByText("Current")).toHaveClass("truncate");
  });

  it("sets title on truncated items for full label access", () => {
    render(
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          {
            label: "とても長い作品タイトルがここに入ります",
          },
        ]}
      />,
    );

    expect(screen.getByText("とても長い作品タイトルがここに入ります")).toHaveAttribute(
      "title",
      "とても長い作品タイトルがここに入ります",
    );
  });
});
