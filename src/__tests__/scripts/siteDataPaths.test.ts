import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  dataDirForSite,
  findRankWatchSite,
  listRankWatchSites,
  loadRankWatchSites,
  resolveSeoDataPaths,
  siteSeoPaths,
} from "../../../scripts/seo/lib/siteDataPaths.mjs";

const repoRoot = path.resolve(__dirname, "../../..");

describe("siteDataPaths", () => {
  it("resolves per-site data directory under data/seo/sites", () => {
    expect(dataDirForSite(repoRoot, "kyonyu-av")).toBe(
      path.join(repoRoot, "data/seo/sites/kyonyu-av"),
    );
    expect(siteSeoPaths(repoRoot, "kyonyu-av").rankHistory).toBe(
      path.join(repoRoot, "data/seo/sites/kyonyu-av/rank-history.json"),
    );
  });

  it("rejects unsafe siteId values", () => {
    expect(() => dataDirForSite(repoRoot, "../etc")).toThrow(/Invalid siteId/);
    expect(() => dataDirForSite(repoRoot, "")).toThrow(/Invalid siteId/);
  });

  it("loads enabled genre sites from rank-watch-sites.json", () => {
    const { sites } = loadRankWatchSites(repoRoot);
    expect(sites.length).toBeGreaterThanOrEqual(5);
    const enabled = listRankWatchSites(repoRoot, { enabledOnly: true });
    expect(enabled.map((s) => s.id)).toEqual(
      expect.arrayContaining([
        "kyonyu-av",
        "hitodzuma-av",
        "jukujo-av",
        "ntr-av",
        "nanpa-videoc",
        "gyaru-videoc",
        "futanari-comic",
      ]),
    );
    expect(enabled.every((s) => s.gscSiteUrl.endsWith("/"))).toBe(true);
  });

  it("finds registry entry and resolves --site-id paths", () => {
    const entry = findRankWatchSite(repoRoot, "nanpa-videoc");
    expect(entry.origin).toBe("https://nanpa.vercel.app");
    expect(entry.gscSiteUrl).toBe("https://nanpa.vercel.app/");

    const paths = resolveSeoDataPaths(repoRoot, { siteId: "ntr-av" });
    expect(paths.siteId).toBe("ntr-av");
    expect(paths.watchwordsPath).toContain(
      path.join("data", "seo", "sites", "ntr-av", "watchwords.json"),
    );
  });

  it("keeps legacy root paths when siteId is omitted", () => {
    const paths = resolveSeoDataPaths(repoRoot, {});
    expect(paths.siteId).toBeNull();
    expect(paths.historyPath).toBe(
      path.join(repoRoot, "data/seo/rank-history.json"),
    );
  });
});
