"use client";
import { describe, expect, it } from "vitest";
import { render } from "@/test/render";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";

describe("BreadcrumbJsonLd", () => {
  it("renders BreadcrumbList JSON-LD in initial HTML script tag", () => {
    render(
      <BreadcrumbJsonLd
        id="breadcrumb-schema"
        items={[
          { label: "動画(AV)", href: "/videoa" },
          { label: "ジャンル一覧", href: "/videoa/genre" },
        ]}
      />,
    );

    const script = document.getElementById("breadcrumb-schema");
    expect(script?.tagName).toBe("SCRIPT");
    expect(script).toHaveAttribute("type", "application/ld+json");
    expect(script).not.toHaveAttribute("data-nscript");

    const jsonLd = JSON.parse(script?.innerHTML ?? "");
    expect(jsonLd["@type"]).toBe("BreadcrumbList");
    expect(jsonLd.itemListElement).toHaveLength(2);
    expect(jsonLd.itemListElement[0].name).toBe("動画(AV)");
    expect(jsonLd.itemListElement[1].name).toBe("ジャンル一覧");
  });
});
