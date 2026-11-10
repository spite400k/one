import type { MstActress } from "@/types/mstActress";
import type { ActressWork } from "./fetchActressWorks";
import { fetchActressWorks } from "./fetchActressWorks";

export type ActressPickupItem = MstActress & {
  latestWork: ActressWork | null;
};

export async function fetchLatestWorksForActresses(
  actressIds: number[],
): Promise<Map<number, ActressWork>> {
  const uniqueIds = [...new Set(actressIds)];
  if (uniqueIds.length === 0) return new Map();

  const pairs = await Promise.all(
    uniqueIds.map(async (id) => {
      const works = await fetchActressWorks(id, 1);
      return [id, works[0] ?? null] as const;
    }),
  );

  const map = new Map<number, ActressWork>();
  for (const [id, work] of pairs) {
    if (work) map.set(id, work);
  }
  return map;
}

export async function enrichActressesWithLatestWorks(
  actresses: MstActress[],
): Promise<ActressPickupItem[]> {
  if (actresses.length === 0) return [];

  const workMap = await fetchLatestWorksForActresses(
    actresses.map((a) => a.actress_id),
  );

  return actresses.map((actress) => ({
    ...actress,
    latestWork: workMap.get(actress.actress_id) ?? null,
  }));
}
