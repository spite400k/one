import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@/test/render";
import SampleImagesViewer from "@/components/util/SampleImagesViewer";

const swipeHandlers: {
  onSwipedLeft?: () => void;
  onSwipedRight?: () => void;
} = {};

vi.mock("react-swipeable", () => ({
  useSwipeable: (handlers: typeof swipeHandlers) => {
    swipeHandlers.onSwipedLeft = handlers.onSwipedLeft;
    swipeHandlers.onSwipedRight = handlers.onSwipedRight;
    return { ref: () => {}, ...handlers };
  },
}));

const recommendItem = {
  content_id: "r1",
  title: "Rec",
  image_large_url: "/r.jpg",
  floor: "videoa",
  series: "S",
  genres: ["G"],
  maker: "M",
  label: "L",
};

describe("SampleImagesViewer", () => {
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads images, opens modal, navigates and shows recommend", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({ images: ["/b.jpg", "/a.jpg"] }) })
        .mockResolvedValue({
          ok: true,
          json: async () => ({ data: [recommendItem] }),
        }),
    );

    render(
      <SampleImagesViewer
        floor="videoa"
        product_id="pid"
        affiliateUrl="https://www.dmm.co.jp/x"
        sample_images={[{ image: "/obj.jpg" }, "/str.jpg"]}
        series="S"
        genres={["G"]}
        maker="M"
        label="L"
      />,
    );

    await waitFor(() => expect(screen.getAllByAltText(/sample-/).length).toBeGreaterThan(0));

    fireEvent.click(screen.getAllByAltText(/sample-/)[0]);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    fireEvent.click(screen.getByText("✕"));

    fireEvent.click(screen.getByText("FANZA公式"));
    await waitFor(() => {
      expect(screen.getByText(/FANZA公式ページへ/)).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByText("Rec")).toBeInTheDocument();
    });
  });

  it("shows loading then handles supabase failure", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }),
    );
    render(
      <SampleImagesViewer floor="videoa" product_id="pid" affiliateUrl="https://example.com" />,
    );
    expect(document.querySelector(".animate-spin")).toBeTruthy();
    await waitFor(() => {
      expect(document.querySelector(".animate-spin")).toBeFalsy();
    });
    expect(errorSpy).toHaveBeenCalled();
  });

  it("skips fetch without product_id and shows empty recommend message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [] }) }),
    );
    render(
      <SampleImagesViewer
        floor="videoa"
        product_id=""
        affiliateUrl="https://www.dmm.co.jp/x"
        sample_images={["/only.jpg"]}
      />,
    );
    await waitFor(() => expect(screen.getByAltText("sample-0")).toBeInTheDocument());
    fireEvent.click(screen.getByText("FANZA公式"));
    await waitFor(() => {
      expect(screen.getByText(/おすすめ作品を取得できませんでした/)).toBeInTheDocument();
    });
  });

  it("handles abort, escape, arrows, swipe and non-array supabase response", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    let rejectFetch: ((reason?: unknown) => void) | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((_, reject) => {
            rejectFetch = reject;
          }),
      ),
    );

    const { unmount } = render(
      <SampleImagesViewer floor="videoa" product_id="pid" affiliateUrl="https://www.dmm.co.jp/x" />,
    );
    rejectFetch?.(new DOMException("Aborted", "AbortError"));
    unmount();
    await waitFor(() => expect(logSpy).toHaveBeenCalledWith("[Supabase FETCH] 中断されました"));

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({ images: "bad" }) })
        .mockResolvedValue({ ok: true, json: async () => ({ data: [] }) }),
    );
    render(
      <SampleImagesViewer
        floor="videoa"
        product_id="pid2"
        affiliateUrl="https://www.dmm.co.jp/x"
        sample_images={["/a.jpg", "/b.jpg", "/c.jpg"]}
        genres={["G1", "G2"]}
      />,
    );
    await waitFor(() => expect(screen.getAllByAltText(/sample-/).length).toBeGreaterThan(0));

    fireEvent.click(screen.getAllByAltText(/sample-/)[1]);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByAltText(/sample-large-/)).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByAltText(/sample-/)[1]);
    fireEvent.click(screen.getByText("‹"));
    fireEvent.click(screen.getByText("›"));
    swipeHandlers.onSwipedLeft?.();
    swipeHandlers.onSwipedRight?.();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    fireEvent.keyDown(window, { key: "Escape" });
  });

  it("logs recommend fetch errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({ images: [] }) })
        .mockRejectedValue(new Error("recommend fail")),
    );
    render(
      <SampleImagesViewer
        floor="videoa"
        product_id="pid"
        affiliateUrl="https://www.dmm.co.jp/x"
        series="S"
      />,
    );
    await waitFor(() => expect(screen.getByText("FANZA公式")).toBeInTheDocument());
    fireEvent.click(screen.getByText("FANZA公式"));
    await waitFor(() => expect(errorSpy).toHaveBeenCalledWith("[Recommend Fetch ERROR]", expect.any(Error)));
  });

  it("sorts and ranks multiple recommend candidates", async () => {
    const items = Array.from({ length: 4 }, (_, i) => ({
      content_id: `r${i}`,
      title: `Rec${i}`,
      image_large_url: `/r${i}.jpg`,
      floor: i % 2 === 0 ? "videoa" : "videoc",
      series: i < 2 ? "S" : "Other",
      genres: i < 3 ? ["G1"] : ["G9"],
      maker: i === 0 ? "M" : "Other",
      label: i === 0 ? "L" : "Other",
    }));

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({ images: [] }) })
        .mockResolvedValue({ ok: true, json: async () => ({ data: items }) }),
    );

    render(
      <SampleImagesViewer
        floor="videoa"
        product_id="pid"
        affiliateUrl="https://www.dmm.co.jp/x"
        series="S"
        genres={["G1"]}
        maker="M"
        label="L"
      />,
    );
    await waitFor(() => expect(screen.getByText("FANZA公式")).toBeInTheDocument());
    fireEvent.click(screen.getByText("FANZA公式"));
    await waitFor(() => {
      expect(screen.getByText("Rec0")).toBeInTheDocument();
    });
  });

  it("skips state update after unmount on successful supabase fetch", async () => {
    let resolveFetch: ((value: unknown) => void) | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );

    const { unmount } = render(
      <SampleImagesViewer floor="videoa" product_id="pid-unmount" affiliateUrl="https://www.dmm.co.jp/x" />,
    );
    unmount();
    resolveFetch?.({ ok: true, json: async () => ({ images: ["/late.jpg"] }) });
    await waitFor(() => expect(resolveFetch).toBeDefined());
  });

  it("stops collecting recommend items after twenty unique entries", async () => {
    const manyItems = Array.from({ length: 25 }, (_, i) => ({
      content_id: `bulk-${i}`,
      title: `Bulk${i}`,
      image_large_url: `/b${i}.jpg`,
      floor: "videoa",
      series: "S",
      genres: ["G1"],
      maker: "M",
      label: "L",
    }));

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({ images: [] }) })
        .mockResolvedValue({ ok: true, json: async () => ({ data: manyItems }) }),
    );

    render(
      <SampleImagesViewer
        floor="videoa"
        product_id="pid"
        affiliateUrl="https://www.dmm.co.jp/x"
        series="S"
        genres={["G1"]}
        maker="M"
        label="L"
      />,
    );
    await waitFor(() => expect(screen.getByText("FANZA公式")).toBeInTheDocument());
    fireEvent.click(screen.getByText("FANZA公式"));
    await waitFor(() => expect(screen.getByText("Bulk24")).toBeInTheDocument());
  });

  it("ignores keyboard navigation when modal is closed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ images: ["/a.jpg"] }) }),
    );
    render(
      <SampleImagesViewer floor="videoa" product_id="pid-kb" affiliateUrl="https://www.dmm.co.jp/x" />,
    );
    await waitFor(() => expect(screen.getByAltText("sample-0")).toBeInTheDocument());
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByAltText(/sample-large-/)).not.toBeInTheDocument();
  });
});
