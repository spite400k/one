import {
  GENRE_RANKING_SEGMENT,
  isWeeklyRankingUiFloor,
} from "@/lib/ranking/rankingHubLinks";
import {
  getRankingAxis,
  getSitePrimaryRankingFloor,
  isRankingFloorAllowed,
} from "@/lib/ranking/siteRankingScope";
import { isProductRankingFloor } from "@/lib/typeMapping";
import { stripTrailingSlash } from "@/lib/seo/legacyPathRedirect";
import { getSiteConfig } from "@/lib/siteConfig";
import type { SiteConfig } from "@/types/siteConfig";

const FLOOR_RANKING_RE =
  /^\/ranking\/([^/]+)\/(weekly|access|likes)(?:\/([^/]+))?$/;

/**
 * Genre-axis sites: `/ranking/{floor}/...` → `/ranking/genre/...`
 * Floor-axis sites: `/ranking/genre/...` → `/ranking/{primaryFloor}/...`
 * Returns null when no redirect is needed.
 */
export function resolveGenreAxisRankingPath(
  pathname: string,
  config: SiteConfig = getSiteConfig(),
): string | null {
  const path = stripTrailingSlash(pathname);
  const axis = getRankingAxis(config);
  const primaryFloor = getSitePrimaryRankingFloor(config);

  if (axis === "genre") {
    // Site-wide access/likes → genre canonical
    if (path === "/ranking/access") return "/ranking/genre/access";
    if (path === "/ranking/likes") return "/ranking/genre/likes";

    const match = path.match(FLOOR_RANKING_RE);
    if (!match) return null;
    const [, floor, kind, date] = match;
    if (floor === GENRE_RANKING_SEGMENT) return null;
    if (!isProductRankingFloor(floor)) return null;
    if (!isRankingFloorAllowed(floor, config)) return null;

    if (kind === "weekly") {
      if (!isWeeklyRankingUiFloor(floor)) {
        return "/ranking/genre/access";
      }
      return date
        ? `/ranking/genre/weekly/${date}`
        : "/ranking/genre/weekly";
    }
    return `/ranking/genre/${kind}`;
  }

  // Floor-axis: genre URLs redirect to primary floor
  if (path === "/ranking/genre/access") {
    return `/ranking/${primaryFloor}/access`;
  }
  if (path === "/ranking/genre/likes") {
    return `/ranking/${primaryFloor}/likes`;
  }
  if (path === "/ranking/genre/weekly") {
    if (!isWeeklyRankingUiFloor(primaryFloor)) {
      return `/ranking/${primaryFloor}/access`;
    }
    return `/ranking/${primaryFloor}/weekly`;
  }
  const genreWeekly = path.match(
    /^\/ranking\/genre\/weekly\/([^/]+)$/,
  );
  if (genreWeekly) {
    if (!isWeeklyRankingUiFloor(primaryFloor)) {
      return `/ranking/${primaryFloor}/access`;
    }
    return `/ranking/${primaryFloor}/weekly/${genreWeekly[1]}`;
  }

  return null;
}
