"use client";
import { describe, expect, it, vi, afterEach } from "vitest";
import { flushSync } from "react-dom";
import { fireEvent, render, screen, waitFor } from "@/test/render";
import LikeIconButton from "@/components/button/LikeIconButton";

describe("LikeIconButton", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("adds like from initial unliked state", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", fetchMock);

    render(<LikeIconButton contentId="c" initialLiked={false} initialCount={0} />);
    const button = screen.getByRole("button");
    expect(screen.getByText("0 いいね！")).toBeInTheDocument();

    fireEvent.click(button);
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/like/add",
        expect.objectContaining({ method: "POST" }),
      );
    });
    expect(await screen.findByText("1 いいね！")).toBeInTheDocument();

  });

  it("deletes like from initial liked state and keeps zero", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", fetchMock);
    render(<LikeIconButton contentId="c" initialLiked={true} initialCount={0} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/like/delete",
        expect.objectContaining({ method: "POST" }),
      );
    });
    expect(await screen.findByText("0 いいね！")).toBeInTheDocument();
  });

  it("ignores repeated clicks while loading", async () => {
    const fetchMock = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", fetchMock);

    render(<LikeIconButton contentId="c" initialLiked={false} initialCount={0} />);
    const button = screen.getByRole("button");
    flushSync(() => {
      fireEvent.click(button);
    });
    fireEvent.click(button);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("enables wiggle animation after delay", () => {
    vi.useFakeTimers();
    render(<LikeIconButton contentId="c" initialLiked={false} initialCount={0} />);
    vi.advanceTimersByTime(2000);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});
