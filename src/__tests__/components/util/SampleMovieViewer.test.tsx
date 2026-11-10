"use client";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, waitFor } from "@/test/render";

const getPublicUrl = vi.fn(() => ({ data: { publicUrl: "https://cdn.example.com/v.mp4" } }));

vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    storage: {
      from: () => ({ getPublicUrl }),
    },
  },
}));

describe("SampleMovieViewer", () => {
  beforeEach(async () => {
    vi.resetModules();
    getPublicUrl.mockClear();
    getPublicUrl.mockReturnValue({ data: { publicUrl: "https://cdn.example.com/v.mp4" } });
  });

  it("renders loading then video", async () => {
    const { default: SampleMovieViewer } = await import("@/components/util/SampleMovieViewer");
    render(<SampleMovieViewer bucket="b" floor="videoa" contentId="pid" />);
    expect(document.querySelector("video")).toBeTruthy();
  });

  it("skips fetch when bucket or contentId is empty", async () => {
    const { default: SampleMovieViewer } = await import("@/components/util/SampleMovieViewer");
    render(<SampleMovieViewer bucket="" floor="videoa" contentId="pid" />);
    expect(document.querySelector("video")).toBeFalsy();
    expect(getPublicUrl).not.toHaveBeenCalled();
  });

  it("logs error when public url is missing", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    getPublicUrl.mockReturnValue({ data: {} });

    const { default: SampleMovieViewer } = await import("@/components/util/SampleMovieViewer");
    render(<SampleMovieViewer bucket="b" floor="videoa" contentId="pid" />);

    await waitFor(() => {
      expect(errorSpy).toHaveBeenCalled();
    });
  });
});
