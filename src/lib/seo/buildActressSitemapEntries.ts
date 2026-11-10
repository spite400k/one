import { getSiteUrl } from "@/lib/siteUrl";
import {
  isIndexableActressBySignals,
  type ActressIndexInput,
} from "@/lib/seo/indexingPolicy";

export type ActressSitemapRow = ActressIndexInput & {
  /** ISO 8601。無い場合は today 扱い */
  updated_at?: string | null;
};

export type BuildActressSitemapOptions = {
  siteUrl?: string;
  changeFrequency?: "daily" | "weekly" | "monthly";
  /**
   * 出演作品数（actress_id 文字列 → 件数）。
   * 指定時は AI ありかつ作品数がしきい値以上の女優のみ掲載。
   */
  actressWorkCounts?: ReadonlyMap<string, number>;
};

/**
 * /actress/[id] 用の Sitemap エントリを生成する。
 * 静的 XML（public/sitemap-actress.xml）の代替として
 * app/sitemap.ts から呼ぶ想定。既存の sitemap index と
 * 併用する場合は二重登録に注意。
 */
export function buildActressSitemapEntries(
  rows: ActressSitemapRow[],
  options?: BuildActressSitemapOptions,
): {
  url: string;
  lastModified: Date;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
}[] {
  const siteUrl = (options?.siteUrl ?? getSiteUrl()).replace(/\/+$/, "");
  const changeFrequency = options?.changeFrequency ?? "weekly";
  const now = new Date();
  const workCounts = options?.actressWorkCounts;

  const filtered =
    workCounts === undefined
      ? rows
      : rows.filter((row) =>
          isIndexableActressBySignals(
            row,
            workCounts.get(String(row.actress_id)) ?? 0,
          ),
        );

  return filtered.map((row) => {
    const lastModified = row.updated_at ? new Date(row.updated_at) : now;
    return {
      url: `${siteUrl}/actress/${row.actress_id}`,
      lastModified: Number.isNaN(lastModified.getTime()) ? now : lastModified,
      changeFrequency,
      priority: 0.7,
    };
  });
}
