import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import { makeDMMItem } from "@/__tests__/helpers/lib";
import { typeMapping } from "@/lib/typeMapping";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";
import ItemCard from "@/components/ItemCard";

describe("ItemCard", () => {
  beforeEach(() => {
    vi.setSystemTime(new Date("2026-06-06T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders badges, price, reviews and affiliate link", async () => {
    const item = makeDMMItem({
      title: "テスト作品",
      release_date: "2026-06-01T00:00:00Z",
      posted_at: "2026-06-05T00:00:00Z",
      review_average: 4.5,
      review_count: 100,
      price: 1000,
      maker: "MK",
      campaign: [{ title: "セール" }],
      image_small_url: "[]",
      affiliate_url: "https://www.dmm.co.jp/x",
    });

    render(<ItemCard item={item} type={typeMapping.digital_videoa} highPriority />);
    expect(screen.getByText("テスト作品")).toBeInTheDocument();
    expect(screen.getByText("新着配信")).toBeInTheDocument();
    expect(screen.getByText("SNSで掲載")).toBeInTheDocument();
    expect(screen.getByText("高評価")).toBeInTheDocument();
    expect(screen.getByText("レビュー多い")).toBeInTheDocument();
    expect(screen.getByText("1,000円")).toBeInTheDocument();
    expect(screen.getByText("MK")).toBeInTheDocument();
    expect(screen.getByText("FANZA公式へ")).toBeInTheDocument();

    fireEvent.click(screen.getByText("FANZA公式へ"));
    expect(sendAccessLog).toHaveBeenCalledWith(
      expect.objectContaining({ screenId: "ItemCard", itemId: item.content_id }),
    );
    expect(trackAffiliateClick).toHaveBeenCalledWith(item.title, item.content_id);
  });

  it("nofollows thin product detail links", () => {
    const item = makeDMMItem({
      review_count: 1,
      review_average: 5,
      created_at: "2020-01-01T00:00:00Z",
    });
    render(<ItemCard item={item} type={typeMapping.digital_videoa} />);
    expect(screen.getByRole("link", { name: /テスト作品/ })).toHaveAttribute(
      "rel",
      "nofollow",
    );
  });

  it("shows long seller badge for old release", () => {
    const item = makeDMMItem({
      release_date: "2020-01-01T00:00:00Z",
      review_average: undefined,
      affiliate_url: undefined,
    });
    render(<ItemCard item={item} type={typeMapping.ebook_comic} />);
    expect(screen.getByText("ロングセラー")).toBeInTheDocument();
  });
});
