import { describe, expect, it } from "vitest";
import kyonyuAv from "../../../sites/kyonyu-av.json";
import type { SiteConfig } from "@/types/siteConfig";
import {
  actressHubRouteSegment,
  applySiteRouteSegmentBlock,
  defaultCommittedRouteSegment,
  floorRouteSegment,
  formatRouteSegmentExports,
  SITE_ROUTE_SEGMENT_BEGIN,
  SITE_ROUTE_SEGMENT_END,
} from "@/lib/siteRouteSegmentPolicy";

const kyonyu = kyonyuAv as SiteConfig;

describe("siteRouteSegmentPolicy", () => {
  it("keeps enabled floors as force-static ISR", () => {
    expect(floorRouteSegment("digital_videoa", kyonyu)).toEqual({
      dynamic: "force-static",
      revalidate: 3600,
    });
  });

  it("skips SSG for disabled floors", () => {
    expect(floorRouteSegment("ebook_comic", kyonyu)).toEqual({
      dynamic: "force-dynamic",
      revalidate: false,
    });
    expect(floorRouteSegment("digital_videoc", kyonyu, 86400)).toEqual({
      dynamic: "force-dynamic",
      revalidate: false,
    });
  });

  it("keeps actress hub when enabled", () => {
    expect(actressHubRouteSegment(kyonyu)).toEqual({
      dynamic: "force-static",
      revalidate: 3600,
    });
  });

  it("skips SSG when actress hub is disabled", () => {
    const site: SiteConfig = {
      ...kyonyu,
      features: { ...kyonyu.features, showActressHub: false },
    };
    expect(actressHubRouteSegment(site)).toEqual({
      dynamic: "force-dynamic",
      revalidate: false,
    });
  });

  it("formats Next-analyzable literals", () => {
    expect(
      formatRouteSegmentExports({
        dynamic: "force-dynamic",
        revalidate: false,
      }),
    ).toBe(
      [
        'export const dynamic = "force-dynamic";',
        "export const revalidate = false;",
      ].join("\n"),
    );
  });

  it("replaces marker blocks with literals", () => {
    const source = [
      'import x from "./x";',
      SITE_ROUTE_SEGMENT_BEGIN,
      'export const dynamic = "force-static";',
      "export const revalidate = 3600;",
      SITE_ROUTE_SEGMENT_END,
      "export default function Page() {}",
    ].join("\n");

    const next = applySiteRouteSegmentBlock(source, {
      dynamic: "force-dynamic",
      revalidate: false,
    });

    expect(next).toContain('export const dynamic = "force-dynamic";');
    expect(next).toContain("export const revalidate = false;");
    expect(next).toContain(SITE_ROUTE_SEGMENT_BEGIN);
    expect(next).toContain(SITE_ROUTE_SEGMENT_END);
  });

  it("uses force-static as committed default", () => {
    expect(defaultCommittedRouteSegment()).toEqual({
      dynamic: "force-static",
      revalidate: 3600,
    });
  });
});
