"use client";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@/test/render";
import ActressRelatedWorksClient from "@/components/ActressRelatedWorksClient";

describe("ActressRelatedWorksClient", () => {
  it("renders loading then works", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            id: "w1",
            title: "work",
            image_large_url: "/l.jpg",
            image_small_url: "/s.jpg",
            content_id: "cid",
            service: "digital",
            floor: "videoa",
          },
        ],
      }),
    );
    render(<ActressRelatedWorksClient actorId="10" />);
    expect(screen.getByText("作品情報を読み込み中…")).toBeInTheDocument();
    expect(await screen.findByText("work")).toBeInTheDocument();
  });

  it("renders error when response is not an array", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ invalid: true }),
      }),
    );
    render(<ActressRelatedWorksClient actorId="10" />);
    expect(await screen.findByText("作品情報の取得に失敗しました。")).toBeInTheDocument();
  });

  it("renders error and empty cases", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce({ ok: false, json: async () => ({}) })
        .mockResolvedValueOnce({ ok: true, json: async () => [] }),
    );
    const { rerender } = render(<ActressRelatedWorksClient actorId="10" />);
    expect(await screen.findByText("作品情報の取得に失敗しました。")).toBeInTheDocument();
    rerender(<ActressRelatedWorksClient actorId="11" />);
    await waitFor(() => {
      expect(screen.getByText("作品情報が見つかりません。")).toBeInTheDocument();
    });
  });
});
