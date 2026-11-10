import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@/test/render";
import SampleImages from "@/components/util/SampleImages";

const images = ["/img/1.jpg", "/img/2.jpg", "/img/3.jpg"];

describe("SampleImages", () => {
  it("ignores keyboard input when modal is closed", () => {
    render(<SampleImages images={images} />);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.queryByAltText(/拡大表示-/)).not.toBeInTheDocument();
  });

  it("renders thumbnails and opens modal on click", () => {
    render(<SampleImages images={images} />);
    expect(screen.getByText("サンプル画像")).toBeInTheDocument();
    fireEvent.click(screen.getByAltText("sample-0"));
    expect(screen.getByAltText("拡大表示-0")).toBeInTheDocument();
  });

  it("navigates with buttons and keyboard", () => {
    render(<SampleImages images={images} />);
    fireEvent.click(screen.getByAltText("sample-0"));

    fireEvent.click(screen.getByText("→"));
    expect(screen.getByAltText("拡大表示-1")).toBeInTheDocument();

    fireEvent.click(screen.getByText("←"));
    expect(screen.getByAltText("拡大表示-0")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByAltText("拡大表示-1")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByAltText("拡大表示-0")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByAltText("拡大表示-0")).not.toBeInTheDocument();
  });

  it("closes modal on backdrop click", () => {
    render(<SampleImages images={images} />);
    fireEvent.click(screen.getByAltText("sample-1"));
    const backdrop = document.querySelector(".fixed.inset-0");
    expect(backdrop).toBeTruthy();
    fireEvent.click(backdrop!);
    expect(screen.queryByAltText("拡大表示-1")).not.toBeInTheDocument();
  });
});
