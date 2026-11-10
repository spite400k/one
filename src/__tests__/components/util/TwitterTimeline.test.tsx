import { describe, expect, it, vi, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import TwitterTimeline from "@/components/util/TwitterTimeline";

describe("TwitterTimeline", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("returns null when account is missing", () => {
    const { container } = render(<TwitterTimeline x_account={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders timeline in production after delay", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.useFakeTimers();
    render(<TwitterTimeline x_account="testuser" />);
    expect(screen.queryByText(/Posts by/)).not.toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.getByText(/Posts by/)).toBeInTheDocument();
    expect(screen.getByText("@testuser")).toBeInTheDocument();
  });
});
