import { beforeEach, describe, expect, it, vi } from "vitest";

const notFoundMock = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", () => ({
  notFound: (...args: unknown[]) => notFoundMock(...args),
}));

describe("requireFloorAllowed", () => {
  beforeEach(() => {
    notFoundMock.mockClear();
    process.env.SITE_ID = "kyonyu-av";
    process.env.NEXT_PUBLIC_SITE_ID = "kyonyu-av";
  });

  it("allows enabled floors without calling notFound", async () => {
    const { requireFloorAllowed } = await import("@/lib/requireFloorAllowed");
    expect(() => requireFloorAllowed("digital_videoa")).not.toThrow();
    expect(notFoundMock).not.toHaveBeenCalled();
  });

  it("calls notFound for floors disabled on the site", async () => {
    const { requireFloorAllowed } = await import("@/lib/requireFloorAllowed");
    expect(() => requireFloorAllowed("doujin_digital_doujin")).toThrow(
      /NEXT_NOT_FOUND/,
    );
    expect(notFoundMock).toHaveBeenCalled();
  });

  it("allows actress hub when enabled", async () => {
    const { requireActressHub } = await import("@/lib/requireFloorAllowed");
    expect(() => requireActressHub()).not.toThrow();
    expect(notFoundMock).not.toHaveBeenCalled();
  });
});
