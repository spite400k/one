import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ManualCampaignCard from "@/components/campaigns/ManualCampaignCard";

describe("ManualCampaignCard", () => {
  it("renders valid campaign card with image", () => {
    render(
      <ManualCampaignCard
        campaign={{
          id: 1,
          title: "セール",
          description: "説明",
          feature_url: "https://www.dmm.co.jp/campaign/1",
          picture_url: "/pic.jpg",
        }}
      />,
    );
    expect(screen.getByText("セール")).toBeInTheDocument();
    expect(screen.getByText("説明")).toBeInTheDocument();
    expect(screen.getByText("開催中")).toBeInTheDocument();
  });

  it("renders placeholder without picture", () => {
    render(
      <ManualCampaignCard
        campaign={{
          id: 2,
          title: "NoImg",
          feature_url: "https://www.fanza.co.jp/x",
        }}
      />,
    );
    expect(screen.getByText("NoImg")).toBeInTheDocument();
  });

  it("returns null for invalid url", () => {
    const { container } = render(
      <ManualCampaignCard
        campaign={{ id: 3, title: "Bad", feature_url: "https://evil.com" }}
      />,
    );
    expect(container.firstChild).toBeNull();
  });
});
