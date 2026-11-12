import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("siteRouteConfig", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.SITE_ID = "kyonyu-av";
    process.env.NEXT_PUBLIC_SITE_ID = "kyonyu-av";
  });

  afterEach(() => {
    delete process.env.SITE_ID;
    delete process.env.NEXT_PUBLIC_SITE_ID;
  });

  it("keeps enabled floors as force-static ISR", async () => {
    const { floorRouteConfig } = await import("@/lib/siteRouteConfig");
    expect(floorRouteConfig("digital_videoa")).toEqual({
      dynamic: "force-static",
      revalidate: 3600,
    });
  });

  it("excludes disabled floors from SSG", async () => {
    const { floorRouteConfig } = await import("@/lib/siteRouteConfig");
    expect(floorRouteConfig("ebook_comic")).toEqual({
      dynamic: "force-dynamic",
      revalidate: false,
    });
    expect(floorRouteConfig("digital_videoc", 86400)).toEqual({
      dynamic: "force-dynamic",
      revalidate: false,
    });
  });

  it("keeps actress hub when enabled", async () => {
    const { actressHubRouteConfig } = await import("@/lib/siteRouteConfig");
    expect(actressHubRouteConfig()).toEqual({
      dynamic: "force-static",
      revalidate: 3600,
    });
  });
});
