import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@/test/render";
import DeferredViewport from "@/components/util/DeferredViewport";

describe("DeferredViewport", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows fallback before intersection then children after", async () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private cb: IntersectionObserverCallback) {}
        observe = vi.fn(() => {
          this.cb([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
        });
        disconnect = vi.fn();
        unobserve = vi.fn();
      },
    );

    render(
      <DeferredViewport rootMargin="400px" minHeight="14rem">
        <div>child-content</div>
      </DeferredViewport>,
    );

    await waitFor(() => {
      expect(screen.getByText("child-content")).toBeInTheDocument();
    });
  });

  it("renders custom fallback", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(_cb: IntersectionObserverCallback) {}
        observe = vi.fn();
        disconnect = vi.fn();
        unobserve = vi.fn();
      },
    );

    render(
      <DeferredViewport fallback={<div>loading</div>}>
        <div>child</div>
      </DeferredViewport>,
    );
    expect(screen.getByText("loading")).toBeInTheDocument();
  });
});
