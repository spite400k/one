"use client";
import { describe, expect, it, vi } from "vitest";

const imgRefHolder = { current: null as HTMLImageElement | null };

vi.mock("react", async (importOriginal) => {
  const React = await importOriginal<typeof import("react")>();
  const originalUseRef = React.useRef;
  return {
    ...React,
    useRef: ((initialValue: unknown) => {
      if (initialValue === null) {
        return imgRefHolder;
      }
      return originalUseRef(initialValue);
    }) as typeof React.useRef,
  };
});

import { fireEvent, render } from "@/test/render";
import AutoAspectImage from "@/components/ui/AutoAspectImage";

describe("AutoAspectImage", () => {
  it("switches class by image orientation", () => {
    render(<AutoAspectImage src="/x.jpg" alt="a" />);
    const img = document.querySelector("img") as HTMLImageElement;
    Object.defineProperty(img, "naturalWidth", { value: 100, configurable: true });
    Object.defineProperty(img, "naturalHeight", { value: 200, configurable: true });
    fireEvent.load(img);
    expect(img.className).toContain("aspect-[2/3]");

    Object.defineProperty(img, "naturalWidth", { value: 300, configurable: true });
    Object.defineProperty(img, "naturalHeight", { value: 100, configurable: true });
    fireEvent.load(img);
    expect(img.className).toContain("aspect-[3/2]");
  });

  it("ignores load when natural dimensions are zero", () => {
    render(<AutoAspectImage src="/zero.jpg" alt="zero" />);
    const img = document.querySelector("img") as HTMLImageElement;
    Object.defineProperty(img, "naturalWidth", { value: 0, configurable: true });
    Object.defineProperty(img, "naturalHeight", { value: 100, configurable: true });
    fireEvent.load(img);
    expect(img.className).toContain("aspect-[2/3]");
  });

  it("skips cached detect when image ref is missing on src change", () => {
    imgRefHolder.current = null;
    const { rerender } = render(<AutoAspectImage src="/a.jpg" alt="a" />);
    rerender(<AutoAspectImage src="/b.jpg" alt="a" />);
    expect(document.querySelector("img")).toBeTruthy();
  });

  it("detects orientation for cached complete images", () => {
    const { rerender } = render(<AutoAspectImage src="/a.jpg" alt="cached" />);
    const img = document.querySelector("img") as HTMLImageElement;
    Object.defineProperty(img, "complete", { value: true, configurable: true });
    Object.defineProperty(img, "naturalWidth", { value: 400, configurable: true });
    Object.defineProperty(img, "naturalHeight", { value: 200, configurable: true });
    rerender(<AutoAspectImage src="/b.jpg" alt="cached" />);
    expect(img.className).toContain("aspect-[3/2]");
  });
});
