import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import { makeDMMItem } from "@/__tests__/helpers/lib";
import AIScoreSection from "@/components/item-detail/AIScoreSection";

describe("AIScoreSection", () => {
  it("renders scores and ai commentary blocks", () => {
    render(
      <AIScoreSection
        item={makeDMMItem({
          auto_comment: "AIコメント本文",
          auto_point: "おすすめポイント",
        })}
        aiReview={{
          score_status: "stable",
          show_score_badge: true,
          current_score: 80,
          content_score: 70,
          emotion_score: 60,
          attraction_score: 50,
          review_digest: "要約1。要約2。",
        }}
      />,
    );
    expect(screen.getByText("AI評価")).toBeInTheDocument();
    expect(screen.getByText("80")).toBeInTheDocument();
    expect(screen.getByText("AIコメント本文")).toBeInTheDocument();
    expect(screen.getByText(/要約1/)).toBeInTheDocument();
    expect(screen.getAllByText("おすすめポイント").length).toBeGreaterThan(0);

    const recommendHeading = screen.getByRole("heading", {
      name: "おすすめポイント",
    });
    expect(recommendHeading.className).toContain("text-amber-800");
    expect(recommendHeading.className).toContain("dark:text-amber-300");
    const recommendBody = screen.getByText("おすすめポイント", {
      selector: "p",
    });
    expect(recommendBody.className).toContain("text-amber-950");
    expect(recommendBody.className).toContain("dark:text-amber-100/90");
  });

  it("renders dashes when scores missing", () => {
    render(<AIScoreSection item={makeDMMItem()} aiReview={null} />);
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });
});
