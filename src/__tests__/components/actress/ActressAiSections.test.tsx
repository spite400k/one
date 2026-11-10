import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ActressAiSections from "@/components/actress/ActressAiSections";

describe("ActressAiSections", () => {
  it("renders all AI sections in the document (SSR-friendly)", () => {
    render(
      <ActressAiSections
        actress={{
          actress_id: "1",
          name: "女優A",
          ai_summary: "特徴です。",
          ai_career: "キャリアです。",
          ai_appeal: "魅力です。",
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "女優解説" })).toBeInTheDocument();
    expect(screen.getByText(/特徴です/)).toBeInTheDocument();
    expect(screen.getByText(/キャリアです/)).toBeInTheDocument();
    expect(screen.getByText(/魅力です/)).toBeInTheDocument();
  });

  it("returns null when no AI text", () => {
    const { container } = render(
      <ActressAiSections actress={{ actress_id: "1", name: "女優B" }} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
