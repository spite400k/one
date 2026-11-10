import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ScoreRadar from "@/components/ui/rader";

describe("ScoreRadar", () => {
  it("renders radar container with defaults", () => {
    render(<ScoreRadar />);
    expect(screen.getByTestId("responsive-container")).toBeInTheDocument();
  });

  it("renders with custom axis labels including long labels", () => {
    render(
      <ScoreRadar
        axis1Label="とても長いジャンル軸ラベル名"
        axis2Label="A2"
        content={10}
        emotion={20}
        attraction={30}
        axis1={40}
        axis2={50}
      />,
    );
    expect(screen.getByTestId("radar-chart")).toBeInTheDocument();
  });
});
