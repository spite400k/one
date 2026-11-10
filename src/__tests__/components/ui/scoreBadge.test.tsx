import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ScoreBadge from "@/components/ui/scoreBadge";

describe("ScoreBadge", () => {
  it("returns null when hidden or show is false", () => {
    const { container: hidden } = render(<ScoreBadge status="hidden" />);
    expect(hidden.firstChild).toBeNull();
    const { container: noShow } = render(<ScoreBadge status="new" show={false} />);
    expect(noShow.firstChild).toBeNull();
  });

  it("renders new status", () => {
    render(<ScoreBadge status="new" />);
    expect(screen.getByText(/新着/)).toBeInTheDocument();
  });

  it("renders developing status", () => {
    render(<ScoreBadge status="developing" />);
    expect(screen.getByText(/急上昇中/)).toBeInTheDocument();
  });

  it("renders stable with trust levels", () => {
    const { rerender } = render(<ScoreBadge status="stable" trustLevel="high" />);
    expect(screen.getByText(/人気確定/)).toBeInTheDocument();
    rerender(<ScoreBadge status="stable" trustLevel="medium" />);
    expect(screen.getByText(/人気確定/)).toBeInTheDocument();
  });

  it("returns null for unknown status", () => {
    const { container } = render(
      <ScoreBadge status={"unknown" as never} />,
    );
    expect(container.firstChild).toBeNull();
  });
});
