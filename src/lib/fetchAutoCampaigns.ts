import { withAffiliateUrls } from "@/lib/dmmAffiliate";
import { supabaseServer } from "@/lib/supabaseServer";
import type { DMMItem } from "@/types/dmm";

export type Campaign = {
  campaign_title: string;
  items: DMMItem[];
};

export type DiscountGroup = {
  discount_percent: number;
  campaign_date_end: string | null;
  campaign_date_start?: string | null;
  campaigns: Campaign[];
};

export type CampaignsData = {
  ongoingDiscount: DiscountGroup[];
  ongoingClosing: DiscountGroup[];
  upcoming: DiscountGroup[];
  ended: DiscountGroup[];
};

type CampaignCategory = CampaignsData;

function sortGroups(
  groups: DiscountGroup[],
  useDiscount = true,
): DiscountGroup[] {
  const sorted = [...groups];

  if (useDiscount) {
    sorted.sort((a, b) => b.discount_percent - a.discount_percent);
  } else {
    sorted.sort((a, b) => {
      if (!a.campaign_date_end) return 1;
      if (!b.campaign_date_end) return -1;
      return (
        new Date(a.campaign_date_end).getTime() -
        new Date(b.campaign_date_end).getTime()
      );
    });
  }

  sorted.forEach((g) => {
    g.campaigns.forEach((c) => {
      c.items.sort((x, y) => (x.price ?? 0) - (y.price ?? 0));
    });
  });

  return sorted;
}

/** サーバーコンポーネント用：自動キャンペーンデータを直接取得 */
export async function fetchAutoCampaigns(): Promise<CampaignsData> {
  const { data: items, error } = await supabaseServer
    .from("vw_posted_dmm_items_campaign")
    .select("*");

  if (error || !items) {
    throw new Error("Failed to fetch auto campaigns");
  }

  const now = new Date();
  const categorized: CampaignCategory = {
    ongoingDiscount: [],
    ongoingClosing: [],
    upcoming: [],
    ended: [],
  };

  items.forEach((item) => {
    const dateBegin = item.campaign_date_begin
      ? new Date(item.campaign_date_begin)
      : null;
    const dateEnd = item.campaign_date_end
      ? new Date(item.campaign_date_end)
      : null;

    let category: keyof CampaignCategory | null = null;

    if (dateBegin && dateBegin <= now && (!dateEnd || dateEnd >= now)) {
      category = "ongoingDiscount";
    } else if (dateBegin && dateBegin > now) {
      category = "upcoming";
    } else if (dateEnd && dateEnd < now) {
      category = "ended";
    }

    if (!category) return;

    const discount = Number(item.discount_percent || 0);
    const endDate = item.campaign_date_end ?? null;

    let discountGroup = categorized[category].find(
      (g) =>
        g.discount_percent === discount && g.campaign_date_end === endDate,
    );

    if (!discountGroup) {
      discountGroup = {
        discount_percent: discount,
        campaign_date_end: endDate,
        campaigns: [],
      };
      categorized[category].push(discountGroup);
    }

    let campaignGroup = discountGroup.campaigns.find(
      (c) => c.campaign_title === item.campaign_title,
    );

    if (!campaignGroup) {
      campaignGroup = {
        campaign_title: item.campaign_title || "",
        items: [],
      };
      discountGroup.campaigns.push(campaignGroup);
    }

    campaignGroup.items.push(withAffiliateUrls(item as DMMItem));
  });

  return {
    ongoingDiscount: sortGroups(categorized.ongoingDiscount),
    ongoingClosing: sortGroups(categorized.ongoingDiscount, false),
    upcoming: sortGroups(categorized.upcoming),
    ended: sortGroups(categorized.ended),
  };
}
