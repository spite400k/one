"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import ActiveFilterChips from "@/components/common/ActiveFilterChips";

describe("ActiveFilterChips", () => {
  it("renders locked and removable chips", () => {
    const onRemove = vi.fn();
    const onClear = vi.fn();
    render(
      <ActiveFilterChips
        lockedLabels={["人妻・主婦"]}
        groups={[
          {
            key: "actresses",
            label: "女優",
            values: ["AIKA"],
            onRemove,
            onClear,
          },
        ]}
      />,
    );

    expect(screen.getByText("人妻・主婦")).toBeInTheDocument();
    expect(screen.getByText("AIKA")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /AIKA/ }));
    expect(onRemove).toHaveBeenCalledWith("AIKA");
  });

  it("clears all removable groups", () => {
    const clearMakers = vi.fn();
    const clearSeries = vi.fn();
    render(
      <ActiveFilterChips
        groups={[
          {
            key: "makers",
            label: "メーカー",
            values: ["SOD"],
            onRemove: vi.fn(),
            onClear: clearMakers,
          },
          {
            key: "series",
            label: "シリーズ",
            values: ["S1"],
            onRemove: vi.fn(),
            onClear: clearSeries,
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "すべて解除" }));
    expect(clearMakers).toHaveBeenCalled();
    expect(clearSeries).toHaveBeenCalled();
  });

  it("renders nothing without locked or selected values", () => {
    const { container } = render(<ActiveFilterChips groups={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
