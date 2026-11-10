"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ActressCard from "@/components/ActressCard";

describe("ActressCard", () => {
  it("renders image fallback and names", () => {
    render(
      <ActressCard
        item={{ actress_id: 1, name: "A", name_kana: "かな", name_en: "EN" }}
        type="actress"
      />,
    );
    expect(screen.getByRole("link", { name: /A/ })).toHaveAttribute(
      "href",
      "/actress/1",
    );
    expect(screen.getByText("かな")).toBeInTheDocument();
  });

  it("handles highPriority and english-name-only path", () => {
    render(
      <ActressCard
        item={{ actress_id: 2, name: "B", name_en: "BEN", image_url: "/x.jpg" }}
        type="actress"
        highPriority
      />,
    );
    expect(screen.getByText("BEN")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /B/ })).toHaveAttribute(
      "href",
      "/actress/2",
    );
  });
});
