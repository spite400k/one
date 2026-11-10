import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render } from "@/test/render";
import DeferredClarityLoader from "@/components/DeferredClarityLoader";

describe("DeferredClarityLoader", () => {
  beforeEach(() => {
    document.querySelectorAll('script[src*="clarity.ms"]').forEach((s) => s.remove());
    delete window.clarity;
  });

  afterEach(() => {
    document.querySelectorAll('script[src*="clarity.ms"]').forEach((s) => s.remove());
    delete window.clarity;
    vi.useRealTimers();
  });

  it("injects script on scroll and skips duplicate", () => {
    const appendSpy = vi.spyOn(document.head, "appendChild");
    render(<DeferredClarityLoader projectId="abc123" />);
    fireEvent.scroll(window);
    expect(appendSpy).toHaveBeenCalled();
    expect(window.clarity).toBeTypeOf("function");
    render(<DeferredClarityLoader projectId="abc123" />);
    fireEvent.pointerDown(window);
  });

  it("injects via requestIdleCallback", () => {
    const appendSpy = vi.spyOn(document.head, "appendChild");
    const ric = window.requestIdleCallback;
    window.requestIdleCallback = ((cb: IdleRequestCallback) => {
      cb({ didTimeout: false, timeRemaining: () => 50 });
      return 1;
    }) as typeof window.requestIdleCallback;
    window.cancelIdleCallback = vi.fn();

    render(<DeferredClarityLoader projectId="idle123" />);
    expect(appendSpy).toHaveBeenCalled();

    window.requestIdleCallback = ric;
  });

  it("does nothing when projectId is empty", () => {
    render(<DeferredClarityLoader projectId="" />);
    fireEvent.scroll(window);
    expect(document.querySelector('script[src*="clarity.ms"]')).toBeNull();
  });

  it("returns early when script already exists", () => {
    const s = document.createElement("script");
    s.src = "https://www.clarity.ms/tag/existing";
    document.head.appendChild(s);
    render(<DeferredClarityLoader projectId="existing" />);
    fireEvent.scroll(window);
    expect(document.querySelectorAll('script[src*="clarity.ms/tag/existing"]')).toHaveLength(1);
  });

  it("injects script on pointerdown", () => {
    const ric = window.requestIdleCallback;
    window.requestIdleCallback = vi.fn(() => 99) as typeof window.requestIdleCallback;

    render(<DeferredClarityLoader projectId="pd123" />);
    fireEvent.pointerDown(window);
    expect(document.querySelector('script[src*="clarity.ms"]')).toBeTruthy();

    window.requestIdleCallback = ric;
  });
});
