"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import HomeItemCarousels from "@/components/HomeItemCarousels";

describe("HomeItemCarousels", () => {
  it("renders without crash", async () => {
    render(<HomeItemCarousels videoa={[]} videoc={[]} comic={[]} digital_doujin={[]} />);
    expect(document.body).toBeInTheDocument();
  });
});
