"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import { WorkCard } from "@/components/WorkCard";

describe("WorkCard", () => {
  it("renders without crash", async () => {
    render(<WorkCard contentId="c1" title="t" imageUrl="/x.jpg" price={1000} />);
    expect(document.body).toBeInTheDocument();
  });
});
