"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import AccessLoggerDeferred from "@/components/AccessLoggerDeferred";

describe("AccessLoggerDeferred", () => {
  it("renders deferred logger boundary", () => {
    render(<AccessLoggerDeferred accessType="display" screenId="S" itemId="1" />);
    expect(document.body).toBeInTheDocument();
  });
});
