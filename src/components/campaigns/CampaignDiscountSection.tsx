"use client";

import { useState } from "react";
import ItemCard from "@/components/ItemCard";
import AccessLogger from "@/components/AccessLogger";
import { getGridType, typeMapping } from "@/lib/typeMapping";
import type { CampaignsData } from "@/lib/fetchAutoCampaigns";

type Props = {
  campaigns: CampaignsData;
};

const tabs: { key: keyof CampaignsData; label: string }[] = [
  { key: "ongoingDiscount", label: "開催中（割引率順）" },
  { key: "ongoingClosing", label: "開催中（終了間近）" },
];

export default function CampaignDiscountSection({ campaigns }: Props) {
  const [activeTab, setActiveTab] =
    useState<keyof CampaignsData>("ongoingDiscount");

  const groups = campaigns[activeTab];

  return (
    <section aria-labelledby="campaigns-discount-heading">
      <AccessLogger accessType="display" screenId="Campaign" />

      <div className="mb-6">
        <h2
          id="campaigns-discount-heading"
          className="text-xl font-bold text-neutral-100"
        >
          割引対象作品
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          割引率や終了日が近い順に並べ替えて表示しています
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-site-primary text-white shadow-sm"
                : "elev-3 text-neutral-300 hover:text-site-accent"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-neutral-400">該当するキャンペーンはありません。</p>
      ) : (
        groups.map((group, idx) => (
          <div
            key={`${group.discount_percent}-${group.campaign_date_end}-${idx}`}
            className="elev-2 mb-6 p-4 sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-site-primary px-3 py-1 text-sm font-bold text-white">
                  {group.discount_percent}% OFF
                </span>
                {group.campaign_date_end && (
                  <span className="text-sm font-medium text-site-accent">
                    {new Date(group.campaign_date_end).toLocaleDateString("ja-JP")}
                    まで
                  </span>
                )}
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-site-primary/20 sm:max-w-xs">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 to-site-primary"
                  style={{ width: `${group.discount_percent}%` }}
                />
              </div>
            </div>

            {group.campaigns.map((c) => (
              <div key={c.campaign_title} className="mb-6 last:mb-0">
                <h3 className="mb-3 border-l-4 border-site-primary pl-3 text-base font-semibold text-neutral-100">
                  {c.campaign_title}
                </h3>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
                  {c.items.map((item) => {
                    const gridType = getGridType(item.service, item.floor);
                    const type = gridType
                      ? typeMapping[gridType]
                      : typeMapping.digital_videoa;

                    return (
                      <ItemCard
                        key={item.content_id}
                        item={item}
                        type={type}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </section>
  );
}
