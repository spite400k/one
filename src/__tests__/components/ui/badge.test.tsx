"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import { Badge } from "@/components/ui/badge";

describe("Badge", () => {
  it("renders without crash", async () => {
    render(<Badge>label</Badge>);
    expect(document.body).toBeInTheDocument();
  });
});
