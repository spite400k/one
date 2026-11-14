import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@/test/render";
import { makeDMMItem } from "@/__tests__/helpers/lib";
import ItemInfo from "@/components/item-detail/ItemInfo";

describe("ItemInfo", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders all metadata sections", () => {
    const item = makeDMMItem({
      actress: JSON.stringify([{ id: 1, name: "女優A" }, "女優B"]),
      actress_ids: "1,2",
      floor: "videoa",
      genre_ids: [101, 102],
      maker: "メーカー",
      release_date: "2024-01-15T00:00:00Z",
      genres: ["G1", "G2"],
      series: "シリーズ",
      campaign: [{ title: "CP", date_begin: "2024-01-01", date_end: "2024-12-31" }],
      auto_summary: "あらすじ1。あらすじ2。",
      tachiyomi_affiliate_url: "https://example.com/read",
    });

    render(
      <ItemInfo
        item={item}
        initialLiked={false}
        initialCount={3}
        linkableGenreIds={[101, 102]}
      />,
    );

    expect(screen.getByText("作品詳細")).toBeInTheDocument();
    expect(screen.getByText("女優A")).toHaveAttribute("href", "/actress/1");
    expect(screen.getByText("女優B")).toHaveAttribute("href", "/actress/2");
    expect(screen.getAllByText("メーカー").length).toBeGreaterThan(0);
    expect(screen.getByText("G1").closest("a")).toHaveAttribute("href", "/videoa/genre/101");
    expect(screen.getByText("G2").closest("a")).toHaveAttribute("href", "/videoa/genre/102");
    expect(screen.getAllByText("シリーズ").length).toBeGreaterThan(0);
    expect(screen.getByText(/CP/)).toBeInTheDocument();
    expect(screen.getByText(/あらすじ1/)).toBeInTheDocument();
    expect(screen.getByText("立ち読みする")).toHaveAttribute("href", "https://example.com/read");
  });

  it("handles invalid actress json gracefully", () => {
    const item = makeDMMItem({
      actress: "not-json" as unknown as string[],
      maker: undefined,
      genres: undefined,
      auto_summary: undefined,
    });
    render(
      <ItemInfo item={item} initialLiked={false} initialCount={0} />,
    );
    expect(screen.getByText("作品詳細")).toBeInTheDocument();
    expect(screen.queryByText("出演")).not.toBeInTheDocument();
  });

  it("parses actress array of strings and objects", () => {
    const item = makeDMMItem({
      actress: ["名前のみ", { name: "Obj", id: 5 }] as unknown as string[],
      actress_ids: "9,5",
    });
    render(
      <ItemInfo item={item} initialLiked={true} initialCount={1} />,
    );
    expect(screen.getByText("名前のみ")).toHaveAttribute("href", "/actress/9");
    expect(screen.getByText("Obj")).toHaveAttribute("href", "/actress/5");
  });

  it("renders editorial description in the visible works section", () => {
    const item = makeDMMItem({
      title: "作品X",
      actress: JSON.stringify([{ id: 1, name: "A" }]),
      actress_ids: "1",
    });
    render(
      <ItemInfo
        item={item}
        initialLiked={false}
        initialCount={0}
        descriptionText="クローラ向けの独自本文"
      />,
    );
    expect(
      screen.getByRole("heading", { name: "作品Xの見どころ・レビュー・評価" }),
    ).toBeInTheDocument();
    expect(screen.getByText("クローラ向けの独自本文")).toBeInTheDocument();
  });

  it("always links actress names to profiles", () => {
    const item = makeDMMItem({
      actress: JSON.stringify([{ id: 1, name: "薄い女優" }, { id: 2, name: "厚い女優" }]),
      actress_ids: "1,2",
    });
    render(
      <ItemInfo item={item} initialLiked={false} initialCount={0} />,
    );
    expect(screen.getByText("薄い女優")).toHaveAttribute("href", "/actress/1");
    expect(screen.getByText("厚い女優")).toHaveAttribute("href", "/actress/2");
  });

  it("renders non-weekly genres as plain text without genre links", () => {
    const item = makeDMMItem({
      floor: "videoa",
      genres: ["週間ジャンル", "薄いジャンル"],
      genre_ids: [101, 999],
    });
    render(
      <ItemInfo
        item={item}
        initialLiked={false}
        initialCount={0}
        linkableGenreIds={[101]}
      />,
    );
    expect(screen.getByText("週間ジャンル").closest("a")).toHaveAttribute(
      "href",
      "/videoa/genre/101",
    );
    expect(screen.getByText("薄いジャンル").closest("a")).toBeNull();
  });

  it("returns empty list for non-array parsed actress json", () => {
    const item = makeDMMItem({
      actress: JSON.stringify({ name: "not-array" }) as unknown as string[],
    });
    render(
      <ItemInfo item={item} initialLiked={false} initialCount={0} />,
    );
    expect(screen.queryByText("出演")).not.toBeInTheDocument();
  });

  it("returns empty list for non-array actress data", () => {
    const item = makeDMMItem({
      actress: { invalid: true } as unknown as string[],
    });
    render(
      <ItemInfo item={item} initialLiked={false} initialCount={0} />,
    );
    expect(screen.queryByText("出演")).not.toBeInTheDocument();
  });

  it("skips invalid actress row entries without valid id", () => {
    const item = makeDMMItem({
      actress: [42, { name: "Valid" }] as unknown as string[],
    });
    render(
      <ItemInfo item={item} initialLiked={false} initialCount={0} />,
    );
    expect(screen.queryByText("出演")).not.toBeInTheDocument();
  });

  it("renders actress names without profile links when actress hub is disabled", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_ID", "gyaru-videoc");
    const item = makeDMMItem({
      actress: JSON.stringify([{ id: 1, name: "女優A" }]),
      actress_ids: "1",
    });
    render(
      <ItemInfo item={item} initialLiked={false} initialCount={0} />,
    );
    expect(screen.getByText("女優A")).toBeInTheDocument();
    expect(screen.getByText("女優A").closest("a")).toBeNull();
  });
});
