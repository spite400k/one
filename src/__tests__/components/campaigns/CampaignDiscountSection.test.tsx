"use client";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import CampaignDiscountSection from "@/components/campaigns/CampaignDiscountSection";

describe("CampaignDiscountSection", () => {
  const campaignItem = {
    content_id: "c1",
    title: "item1",
    item_url: "u",
    affiliate_url: "a",
    image_large_url: "/x.jpg",
    image_small_url: "/x.jpg",
    created_at: "2020-01-01",
    service: "digital",
    floor: "videoa",
  };

  it("shows empty message", () => {
    render(
      <CampaignDiscountSection campaigns={{ ongoingDiscount: [], ongoingClosing: [] }} />,
    );
    expect(screen.getByText("該当するキャンペーンはありません。")).toBeInTheDocument();
  });

  it("renders groups and switches tabs", () => {
    render(
      <CampaignDiscountSection
        campaigns={{
          ongoingDiscount: [
            {
              discount_percent: 50,
              campaign_date_end: "2025-01-01",
              campaigns: [{ campaign_title: "title1", items: [campaignItem] }],
            },
          ],
          ongoingClosing: [
            {
              discount_percent: 10,
              campaign_date_end: null,
              campaigns: [{ campaign_title: "title2", items: [campaignItem] }],
            },
          ],
        }}
      />,
    );
    expect(screen.getByText("50% OFF")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "開催中（終了間近）" }));
    expect(screen.getByText("10% OFF")).toBeInTheDocument();
  });
});
