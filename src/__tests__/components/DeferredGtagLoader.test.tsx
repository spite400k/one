import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render } from "@/test/render";
import DeferredGtagLoader from "@/components/DeferredGtagLoader";

describe("DeferredGtagLoader", () => {
  beforeEach(() => {
    document.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
  });

  afterEach(() => {
    document.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
    vi.useRealTimers();
  });

  it("injects script on scroll and skips duplicate", () => {
    const appendSpy = vi.spyOn(document.head, "appendChild");
    render(<DeferredGtagLoader gaId="G-1" />);
    fireEvent.scroll(window);
    expect(appendSpy).toHaveBeenCalled();
    render(<DeferredGtagLoader gaId="G-1" />);
    fireEvent.pointerDown(window);
  });

  it("injects via requestIdleCallback", async () => {
    vi.useFakeTimers();
    const appendSpy = vi.spyOn(document.head, "appendChild");
    const ric = window.requestIdleCallback;
    window.requestIdleCallback = ((cb: IdleRequestCallback) => {
      cb({ didTimeout: false, timeRemaining: () => 50 });
      return 1;
    }) as typeof window.requestIdleCallback;
    window.cancelIdleCallback = vi.fn();

    render(<DeferredGtagLoader gaId="G-2" />);
    expect(appendSpy).toHaveBeenCalled();

    window.requestIdleCallback = ric;
  });

  it("uses setTimeout fallback without requestIdleCallback", () => {
    vi.useFakeTimers();
    const ric = window.requestIdleCallback;
    const cic = window.cancelIdleCallback;
    // @ts-expect-error test override
    delete window.requestIdleCallback;
    // @ts-expect-error test override
    delete window.cancelIdleCallback;

    render(<DeferredGtagLoader gaId="G-3" />);
    vi.advanceTimersByTime(10_000);

    window.requestIdleCallback = ric;
    window.cancelIdleCallback = cic;
  });

  it("does nothing when gaId is empty", () => {
    render(<DeferredGtagLoader gaId="" />);
    fireEvent.scroll(window);
  });

  it("returns early when script already exists", () => {
    const s = document.createElement("script");
    s.src = "https://www.googletagmanager.com/gtag/js?id=G-EXIST";
    document.head.appendChild(s);
    render(<DeferredGtagLoader gaId="G-EXIST" />);
    fireEvent.scroll(window);
  });

  it("cancels idle callback on unmount before inject", () => {
    const cancelSpy = vi.fn();
    window.requestIdleCallback = vi.fn(() => 42) as typeof window.requestIdleCallback;
    window.cancelIdleCallback = cancelSpy;

    const { unmount } = render(<DeferredGtagLoader gaId="G-CLEAN" />);
    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);
  });

  it("returns early when inject already ran via idle callback", () => {
    let idleCb: IdleRequestCallback | undefined;
    window.requestIdleCallback = vi.fn((cb: IdleRequestCallback) => {
      idleCb = cb;
      return 1;
    }) as typeof window.requestIdleCallback;

    render(<DeferredGtagLoader gaId="G-IDLE-FIRST" />);
    fireEvent.scroll(window);
    idleCb?.({ didTimeout: false, timeRemaining: () => 50 });
    expect(
      document.querySelectorAll('script[src*="googletagmanager.com/gtag/js?id=G-IDLE-FIRST"]').length,
    ).toBe(1);
  });

  it("returns early when inject already completed", () => {
    const ric = window.requestIdleCallback;
    const cic = window.cancelIdleCallback;
    window.requestIdleCallback = vi.fn(() => 77) as typeof window.requestIdleCallback;
    window.cancelIdleCallback = vi.fn();

    const src = "https://www.googletagmanager.com/gtag/js?id=G-DUP2";
    render(<DeferredGtagLoader gaId="G-DUP2" />);
    fireEvent.scroll(window);
    fireEvent.scroll(window);
    expect(document.querySelectorAll(`script[src="${src}"]`)).toHaveLength(1);

    window.requestIdleCallback = ric;
    window.cancelIdleCallback = cic;
  });

  it("returns early inside inject when script was added externally", () => {
    const ric = window.requestIdleCallback;
    window.requestIdleCallback = vi.fn(() => 99) as typeof window.requestIdleCallback;

    const src = "https://www.googletagmanager.com/gtag/js?id=G-36";
    render(<DeferredGtagLoader gaId="G-36" />);
    const pre = document.createElement("script");
    pre.src = src;
    document.head.appendChild(pre);
    fireEvent.scroll(window);
    expect(document.querySelectorAll(`script[src="${src}"]`)).toHaveLength(1);
    pre.remove();

    window.requestIdleCallback = ric;
  });

  it("injects script on pointerdown", () => {
    const ric = window.requestIdleCallback;
    window.requestIdleCallback = vi.fn(() => 99) as typeof window.requestIdleCallback;

    render(<DeferredGtagLoader gaId="G-PD" />);
    fireEvent.pointerDown(window);
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeTruthy();

    window.requestIdleCallback = ric;
  });
});
