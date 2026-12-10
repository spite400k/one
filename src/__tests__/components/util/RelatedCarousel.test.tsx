"use client";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@/test/render";
import RelatedCarousel, {
  normalizeRelatedLabelAndKeyword,
} from "@/components/util/RelatedCarousel";

describe("normalizeRelatedLabelAndKeyword", () => {
  it("peels nested json string layers", () => {
    const value = '["{\\"name\\":\\"Nested\\"}"]';
    expect(normalizeRelatedLabelAndKeyword("label", value)).toEqual({
      displayLabel: "Nested",
      apiKeyword: "Nested",
    });
  });

  it("returns empty keyword for null actress entry", () => {
    expect(normalizeRelatedLabelAndKeyword("actress", [null])).toEqual({
      displayLabel: "",
      apiKeyword: "",
    });
  });
});

describe("RelatedCarousel", () => {
  it("shows loading then renders list", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: async () => ({
        data: [
          {
            content_id: "c1",
            title: "tt",
            image_large_url: "/x.jpg",
            floor: "videoa",
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<RelatedCarousel type="maker" value="maker" excludeId="x" floor="videoa" />);
    expect(screen.getByText("読み込み中...")).toBeInTheDocument();
    expect(await screen.findByText("tt")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("floor=videoa"),
    );
  });

  it("returns null for empty data and handles actress parsing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: async () => ({ data: [] }),
      }),
    );
    const { container } = render(
      <RelatedCarousel
        type="actress"
        value={JSON.stringify([{ name: "A" }])}
        excludeId="x"
        floor="videoa"
      />,
    );
    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });

  it("parses json object and array values and handles fetch errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          json: async () => ({
            data: [{ content_id: "c2", title: "series-title", image_large_url: "/y.jpg", floor: "videoa" }],
          }),
        })
        .mockRejectedValueOnce(new Error("network")),
    );

    render(
      <RelatedCarousel
        type="series"
        value={JSON.stringify({ name: "SeriesObj" })}
        excludeId="x"
        floor="videoa"
        title="Custom"
      />,
    );
    expect(await screen.findByText("series-title")).toBeInTheDocument();

    render(
      <RelatedCarousel type="label" value={["LabelA", "LabelB"]} excludeId="x" floor="videoa" />,
    );
    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
  });

  it("skips fetch when keyword is empty", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<RelatedCarousel type="genre" value="" excludeId="x" floor="videoa" />);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("covers invalid json peel branch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: async () => ({
          data: [{ content_id: "x1", title: "peeled-1", image_large_url: "/i", floor: "videoa" }],
        }),
      }),
    );
    render(<RelatedCarousel type="label" value="[{invalid" excludeId="e" floor="videoa" />);
    expect(await screen.findByText("peeled-1")).toBeInTheDocument();
  });

  it("covers empty json array peel branch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: async () => ({
          data: [{ content_id: "x2", title: "peeled-2", image_large_url: "/i", floor: "videoa" }],
        }),
      }),
    );
    render(<RelatedCarousel type="label" value="null" excludeId="e" floor="videoa" />);
    expect(await screen.findByText("peeled-2")).toBeInTheDocument();
  });

  it("covers non-string peel branch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: async () => ({
          data: [{ content_id: "x3", title: "peeled-3", image_large_url: "/i", floor: "videoa" }],
        }),
      }),
    );
    render(<RelatedCarousel type="label" value={42} excludeId="e" floor="videoa" />);
    expect(await screen.findByText("peeled-3")).toBeInTheDocument();
  });

  it("covers parsed primitive json peel branch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: async () => ({
          data: [{ content_id: "x4", title: "peeled-4", image_large_url: "/i", floor: "videoa" }],
        }),
      }),
    );
    render(<RelatedCarousel type="label" value="5" excludeId="e" floor="videoa" />);
    expect(await screen.findByText("peeled-4")).toBeInTheDocument();
  });

  it("covers null actress entry and double-encoded json peel", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(
      <RelatedCarousel
        type="actress"
        value={[null]}
        excludeId="e"
        floor="videoa"
      />,
    );
    expect(fetchMock).not.toHaveBeenCalled();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: async () => ({
          data: [{ content_id: "x5", title: "peeled-5", image_large_url: "/i", floor: "videoa" }],
        }),
      }),
    );
    render(
      <RelatedCarousel
        type="label"
        value={[JSON.stringify(JSON.stringify({ name: "Nested" }))]}
        excludeId="e"
        floor="videoa"
      />,
    );
    expect(await screen.findByText("peeled-5")).toBeInTheDocument();
  });
});
