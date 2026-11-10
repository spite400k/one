"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ActressGrid from "@/components/ActressGrid";

describe("ActressGrid", () => {
  it("shows empty state", () => {
    render(<ActressGrid items={[]} type="actress" />);
    expect(screen.getByText("該当する女優が見つかりませんでした。")).toBeInTheDocument();
  });

  it("renders actress cards as profile links", () => {
    render(
      <ActressGrid
        items={[
          { actress_id: 1, name: "A" },
          { actress_id: 2, name: "B" },
        ]}
        type="actress"
      />,
    );
    expect(screen.getByRole("link", { name: /A/ })).toHaveAttribute(
      "href",
      "/actress/1",
    );
    expect(screen.getByRole("link", { name: /B/ })).toHaveAttribute(
      "href",
      "/actress/2",
    );
  });
});
