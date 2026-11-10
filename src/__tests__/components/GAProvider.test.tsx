"use client";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test/render";
import GAProvider from "@/components/GAProvider";
import { pageview } from "@/lib/gtag";

describe("GAProvider", () => {
  it("sends pageview", () => {
    const spy = vi.mocked(pageview);
    render(<GAProvider />);
    expect(spy).toHaveBeenCalled();
  });
});
