import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import { createCachedServerFn } from "@/lib/serverCache";
import { supabaseServer } from "@/lib/supabaseServer";
import { typeMapping } from "@/lib/typeMapping";
import type { DMMItem } from "@/types/dmm";

type HomeFloorKey = keyof typeof typeMapping;

async function fetchItemsByType(type: HomeFloorKey): Promise<DMMItem[]> {
  const { data, error } = await supabaseServer
    .from("vw_posted_dmm_items")
    .select("*")
    .eq("service", typeMapping[type].service)
    .eq("floor", typeMapping[type].floor)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) throw error;
  return withAffiliateUrlsList((data ?? []) as DMMItem[]);
}

export type HomeData = {
  videoa: DMMItem[];
  videoc: DMMItem[];
  comic: DMMItem[];
  digital_doujin: DMMItem[];
};

async function fetchHomeDataUncached(): Promise<HomeData> {
  const [videoa, videoc, comic, digital_doujin] = await Promise.all([
    fetchItemsByType("digital_videoa"),
    fetchItemsByType("digital_videoc"),
    fetchItemsByType("ebook_comic"),
    fetchItemsByType("doujin_digital_doujin"),
  ]);

  return { videoa, videoc, comic, digital_doujin };
}

/** サーバーコンポーネント用。トップ ISR と同じ 1 時間の Data Cache */
export const fetchHomeData = createCachedServerFn(
  fetchHomeDataUncached,
  "fetchHomeData",
  { revalidate: 3600, tags: ["home-data"] },
);
