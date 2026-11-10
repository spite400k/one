"use client";
import { describe, expect, it, afterEach } from "vitest";
import { render, screen } from "@/test/render";
import DmmWidgetSection from "@/components/DmmWidgetSection";

describe("DmmWidgetSection", () => {
  afterEach(() => {
    document.querySelectorAll("#dmm-widget-scripts").forEach((node) => node.remove());
  });

  it("renders without crash", async () => {
    render(<DmmWidgetSection />);
    expect(document.body).toBeInTheDocument();
  });

  it("skips script injection when widget script already exists", () => {
    const existing = document.createElement("script");
    existing.id = "dmm-widget-scripts";
    document.body.appendChild(existing);

    render(<DmmWidgetSection />);
    expect(document.querySelectorAll("#dmm-widget-scripts")).toHaveLength(1);
    existing.remove();
  });
});
