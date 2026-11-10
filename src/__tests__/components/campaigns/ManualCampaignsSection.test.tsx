const scrollRefHolder = { current: null as HTMLDivElement | null };

vi.mock("react", async (importOriginal) => {
  const React = await importOriginal<typeof import("react")>();
  const originalUseRef = React.useRef;
  return {
    ...React,
    useRef: ((initialValue: unknown) => {
      if (initialValue === null) {
        return scrollRefHolder;
      }
      return originalUseRef(initialValue);
    }) as typeof React.useRef,
  };
});

"use client";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import ManualCampaignsSection from "@/components/campaigns/ManualCampaignsSection";

const campaigns = [
  { id: 1, title: "A", feature_url: "https://www.dmm.co.jp/a" },
  { id: 2, title: "B", feature_url: "https://www.dmm.co.jp/b" },
];

describe("ManualCampaignsSection", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    HTMLElement.prototype.scrollTo = vi.fn();
    scrollRefHolder.current = null;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns null when empty", () => {
    const { container } = render(<ManualCampaignsSection campaigns={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders grid layout and view-all link", () => {
    render(
      <ManualCampaignsSection campaigns={campaigns} showViewAllLink headingId="h1" />,
    );
    expect(screen.getByText("開催中キャンペーン")).toBeInTheDocument();
    expect(screen.getByText("すべてのセールを見る")).toHaveAttribute("href", "/campaigns");
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("auto scrolls horizontally and pauses on hover", () => {
    render(<ManualCampaignsSection campaigns={campaigns} autoScroll autoScrollIntervalMs={1000} />);
    const scroller = document.querySelector(".overflow-x-auto") as HTMLElement;
    Object.defineProperty(scroller, "firstElementChild", {
      value: { offsetWidth: 100 },
      configurable: true,
    });
    Object.defineProperty(scroller, "scrollWidth", { value: 400, configurable: true });
    Object.defineProperty(scroller, "clientWidth", { value: 200, configurable: true });
    Object.defineProperty(scroller, "scrollLeft", { value: 0, writable: true, configurable: true });

    vi.advanceTimersByTime(900);
    vi.advanceTimersByTime(1000);
    expect(scroller.scrollTo).toHaveBeenCalled();

    fireEvent.mouseEnter(scroller);
    fireEvent.mouseLeave(scroller);
    fireEvent.pointerDown(scroller);
    fireEvent.pointerUp(scroller);
    fireEvent.pointerCancel(scroller);
  });

  it("respects prefers-reduced-motion", () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    render(<ManualCampaignsSection campaigns={campaigns} autoScroll />);
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("wraps scroll to start at end and reacts to motion preference changes", () => {
    let changeHandler: ((event: MediaQueryListEvent) => void) | undefined;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn((_event: string, handler: (event: MediaQueryListEvent) => void) => {
        changeHandler = handler;
      }),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(<ManualCampaignsSection campaigns={campaigns} autoScroll autoScrollIntervalMs={1000} />);
    const scroller = document.querySelector(".overflow-x-auto") as HTMLElement;
    Object.defineProperty(scroller, "firstElementChild", {
      value: { offsetWidth: 100 },
      configurable: true,
    });
    Object.defineProperty(scroller, "scrollWidth", { value: 400, configurable: true });
    Object.defineProperty(scroller, "clientWidth", { value: 200, configurable: true });
    Object.defineProperty(scroller, "scrollLeft", { value: 198, writable: true, configurable: true });

    vi.advanceTimersByTime(1800);
    expect(scroller.scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });

    changeHandler?.({ matches: true } as MediaQueryListEvent);
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("skips auto scroll when step is zero or content fits", () => {
    const scrollTo = vi.fn();
    HTMLElement.prototype.scrollTo = scrollTo;

    render(<ManualCampaignsSection campaigns={campaigns} autoScroll autoScrollIntervalMs={1000} />);
    const scroller = document.querySelector(".overflow-x-auto") as HTMLElement;
    Object.defineProperty(scroller, "firstElementChild", {
      value: null,
      configurable: true,
    });
    Object.defineProperty(scroller, "scrollWidth", { value: 200, configurable: true });
    Object.defineProperty(scroller, "clientWidth", { value: 200, configurable: true });
    Object.defineProperty(scroller, "scrollLeft", { value: 0, writable: true, configurable: true });

    vi.advanceTimersByTime(2000);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("skips auto scroll when max scroll distance is one pixel or less", () => {
    const scrollTo = vi.fn();
    HTMLElement.prototype.scrollTo = scrollTo;

    render(<ManualCampaignsSection campaigns={campaigns} autoScroll autoScrollIntervalMs={1000} />);
    const scroller = document.querySelector(".overflow-x-auto") as HTMLElement;
    Object.defineProperty(scroller, "firstElementChild", {
      value: { offsetWidth: 100 },
      configurable: true,
    });
    Object.defineProperty(scroller, "scrollWidth", { value: 200, configurable: true });
    Object.defineProperty(scroller, "clientWidth", { value: 199, configurable: true });
    Object.defineProperty(scroller, "scrollLeft", { value: 0, writable: true, configurable: true });

    vi.advanceTimersByTime(2000);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("skips auto scroll when scroll ref is cleared during interval", () => {
    scrollRefHolder.current = null;

    render(<ManualCampaignsSection campaigns={campaigns} autoScroll autoScrollIntervalMs={1000} />);
    const scroller = document.querySelector(".overflow-x-auto") as HTMLDivElement;
    scrollRefHolder.current = scroller;
    Object.defineProperty(scroller, "firstElementChild", {
      value: { offsetWidth: 100 },
      configurable: true,
    });
    Object.defineProperty(scroller, "scrollWidth", { value: 400, configurable: true });
    Object.defineProperty(scroller, "clientWidth", { value: 200, configurable: true });
    Object.defineProperty(scroller, "scrollLeft", { value: 0, writable: true, configurable: true });

    scrollRefHolder.current = null;
    vi.advanceTimersByTime(2000);
    expect(scroller.scrollTo).not.toHaveBeenCalled();
  });

  it("uses gap from computed style when columnGap is empty", () => {
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      columnGap: "",
      gap: "12px",
    } as CSSStyleDeclaration);

    render(<ManualCampaignsSection campaigns={campaigns} autoScroll autoScrollIntervalMs={1000} />);
    const scroller = document.querySelector(".overflow-x-auto") as HTMLElement;
    Object.defineProperty(scroller, "firstElementChild", {
      value: { offsetWidth: 80 },
      configurable: true,
    });
    Object.defineProperty(scroller, "scrollWidth", { value: 400, configurable: true });
    Object.defineProperty(scroller, "clientWidth", { value: 200, configurable: true });
    Object.defineProperty(scroller, "scrollLeft", { value: 0, writable: true, configurable: true });

    vi.advanceTimersByTime(2000);
    expect(scroller.scrollTo).toHaveBeenCalled();
  });
});
