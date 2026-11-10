"use client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@/test/render";
import ItemDetailPage from "@/components/item-detail/ItemDetailPage";
import type { DMMItem } from "@/types/dmm";

vi.mock("@/components/item-detail/PurchaseStickyBox", () => ({
  default: ({
    onFreeSample,
  }: {
    onFreeSample: () => void;
  }) => (
    <button type="button" onClick={onFreeSample}>
      free-sample
    </button>
  ),
}));

describe("ItemDetailPage", () => {
  const baseItem = {
    id: "1",
    content_id: "cid",
    title: "T",
    item_url: "u",
    affiliate_url: "https://www.dmm.co.jp/a",
    image_large_url: "/x.jpg",
    image_small_url: "/y.jpg",
    created_at: "2020-01-01",
    service: "digital",
    floor: "videoa",
    sample_images: [],
    product_id: "pid",
  };

  beforeEach(() => {
    vi.spyOn(document, "getElementById").mockImplementation((id: string) => {
      if (id === "item-hero-media" || id === "item-sample-gallery") {
        return { scrollIntoView: vi.fn() } as unknown as HTMLElement;
      }
      return null;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads ai review and manual campaigns with images", async () => {
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      cb({ didTimeout: false, timeRemaining: () => 50 });
      return 1;
    }) as typeof window.requestIdleCallback;

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockImplementation((url: string) => {
          if (String(url).includes("/api/ai-review/")) {
            return Promise.resolve({ ok: true, json: async () => ({ current_score: 70 }) });
          }
          if (String(url).includes("/api/campaigns/manual/list")) {
            return Promise.resolve({
              ok: true,
              json: async () => [
                {
                  id: "m1",
                  title: "cp",
                  description: "desc",
                  feature_url: "https://www.dmm.co.jp/cp",
                  picture_url: "/pic.jpg",
                },
              ],
            });
          }
          return Promise.resolve({ ok: false, json: async () => [] });
        }),
    );
    render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
      />,
    );
    await waitFor(() => {
      expect(screen.getByText("cp")).toBeInTheDocument();
    });
    expect(screen.getByText("desc")).toBeInTheDocument();
  });

  it("skips client AI fetch when initialAiReview is provided", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    vi.stubGlobal("fetch", fetchMock);
    render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
        initialAiReview={{
          score_status: "stable",
          show_score_badge: true,
          current_score: 91,
          review_digest: "SSRレビュー。",
        }}
      />,
    );
    expect(screen.getByText("SSRレビュー。")).toBeInTheDocument();
    await waitFor(() => {
      const aiCalls = fetchMock.mock.calls.filter(
        (args) => typeof args[0] === "string" && String(args[0]).includes("/api/ai-review/"),
      );
      expect(aiCalls).toHaveLength(0);
    });
  });

  it("renders iframe when sample movie exists and scrolls on free sample", () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => [] }));
    render(
      <ItemDetailPage
        item={{ ...baseItem, sample_movie_url: "https://movie.example" }}
        initialLiked={false}
        initialCount={0}
      />,
    );
    fireEvent.click(screen.getByText("free-sample"));
    const iframe = document.querySelector("iframe");
    expect(iframe).toBeTruthy();
    expect(iframe).toHaveAttribute("height", "480");
    expect(iframe).toHaveAttribute("width", "720");
  });

  it("opens tachiyomi on free sample", () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => [] }));
    render(
      <ItemDetailPage
        item={{ ...baseItem, tachiyomi_affiliate_url: "https://example.com/t" }}
        initialLiked={false}
        initialCount={0}
      />,
    );
    fireEvent.click(screen.getByText("free-sample"));
    expect(openSpy).toHaveBeenCalled();
    expect(screen.getByText("立ち読みを試す")).toBeInTheDocument();
  });

  it("scrolls to gallery when no sample movie or tachiyomi", () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => [] }));
    render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
      />,
    );
    fireEvent.click(screen.getByText("free-sample"));
    expect(document.getElementById).toHaveBeenCalledWith("item-sample-gallery");
  });

  it("ignores AbortError on ai review fetch abort", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      cb({ didTimeout: false, timeRemaining: () => 50 });
      return 1;
    }) as typeof window.requestIdleCallback;

    vi.stubGlobal(
      "fetch",
      vi.fn((_url, opts?: RequestInit) =>
        new Promise((_resolve, reject) => {
          opts?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        }),
      ),
    );

    const { unmount } = render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
      />,
    );
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    unmount();
    await waitFor(() => {
      expect(errorSpy).not.toHaveBeenCalledWith("AIレビュー取得失敗", expect.anything());
    });
  });

  it("logs manual campaign errors and cancels idle callback on unmount", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const cancelSpy = vi.fn();
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      cb({ didTimeout: false, timeRemaining: () => 50 });
      return 99;
    }) as typeof window.requestIdleCallback;
    window.cancelIdleCallback = cancelSpy;

    vi.stubGlobal("fetch", vi.fn((url: string) => {
      if (String(url).includes("/api/campaigns/manual/list")) {
        return Promise.reject(new Error("manual fail"));
      }
      return Promise.resolve({ ok: false, json: async () => [] });
    }));

    const { unmount } = render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
      />,
    );

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith("[ItemDetail] manual error", expect.any(Error));
    });
    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(99);
  });

  it("uses setTimeout fallback when requestIdleCallback missing for ai fetch", async () => {
    const ric = window.requestIdleCallback;
    const cic = window.cancelIdleCallback;
    // @ts-expect-error test override
    delete window.requestIdleCallback;
    // @ts-expect-error test override
    delete window.cancelIdleCallback;

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, json: async () => [] }),
    );

    render(
      <ItemDetailPage
        item={{ ...baseItem, service: undefined, floor: undefined } as unknown as DMMItem}
        initialLiked={false}
        initialCount={0}
      />,
    );
    await waitFor(() => expect(fetch).toHaveBeenCalled());

    window.requestIdleCallback = ric;
    window.cancelIdleCallback = cic;
  });

  it("skips manual campaign update after unmount before fetch resolves", async () => {
    let resolveManual: ((value: unknown) => void) | undefined;
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      cb({ didTimeout: false, timeRemaining: () => 50 });
      return 1;
    }) as typeof window.requestIdleCallback;

    vi.stubGlobal("fetch", vi.fn((url: string) => {
      if (String(url).includes("/api/campaigns/manual/list")) {
        return new Promise((resolve) => {
          resolveManual = resolve;
        });
      }
      return Promise.resolve({ ok: false, json: async () => [] });
    }));

    const { unmount } = render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
      />,
    );

    await waitFor(() => expect(fetch).toHaveBeenCalled());
    unmount();
    resolveManual?.({
      ok: true,
      json: async () => [{ id: "late", title: "late-cp", feature_url: "https://example.com" }],
    });
    expect(screen.queryByText("late-cp")).not.toBeInTheDocument();
  });

  it("skips manual campaign load when cancelled before idle callback", async () => {
    let idleCb: IdleRequestCallback | undefined;
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      idleCb = cb;
      return 77;
    }) as typeof window.requestIdleCallback;

    vi.stubGlobal("fetch", fetchMock);

    const { unmount } = render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
      />,
    );
    unmount();
    idleCb?.({ didTimeout: false, timeRemaining: () => 50 });

    expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/api/campaigns/manual/list"))).toHaveLength(0);
  });

  it("logs non-abort ai review fetch errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      cb({ didTimeout: false, timeRemaining: () => 50 });
      return 1;
    }) as typeof window.requestIdleCallback;

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ai fail")));

    render(
      <ItemDetailPage
        item={baseItem}
        initialLiked={false}
        initialCount={0}
      />,
    );

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalledWith("AIレビュー取得失敗", expect.any(Error));
    });
  });
});
