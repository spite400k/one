/**
 * Per-site SEO Rank Watch data paths and registry helpers.
 */

import fs from "node:fs";
import path from "node:path";

export const RANK_WATCH_SITES_REL = "data/seo/rank-watch-sites.json";

/**
 * @param {string} repo
 * @param {string} siteId
 */
export function dataDirForSite(repo, siteId) {
  const id = String(siteId || "").trim();
  if (!id || id.includes("..") || id.includes("/") || id.includes("\\")) {
    throw new Error(`Invalid siteId: ${siteId}`);
  }
  return path.join(repo, "data/seo/sites", id);
}

/**
 * @param {string} repo
 * @param {string} siteId
 */
export function siteSeoPaths(repo, siteId) {
  const dir = dataDirForSite(repo, siteId);
  return {
    dir,
    watchwords: path.join(dir, "watchwords.json"),
    rankHistory: path.join(dir, "rank-history.json"),
    discoveredCandidates: path.join(dir, "discovered-candidates.json"),
    indexInspection: path.join(dir, "index-inspection.json"),
    inspectionUrls: path.join(dir, "inspection-urls.json"),
  };
}

/**
 * @param {string} repo
 * @returns {{ note?: string, sites: Array<{ id: string, origin: string, gscSiteUrl: string, enabled?: boolean, inspectionPaths?: string[] }> }}
 */
export function loadRankWatchSites(repo) {
  const filePath = path.join(repo, RANK_WATCH_SITES_REL);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing rank-watch registry: ${filePath}`);
  }
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (!raw || !Array.isArray(raw.sites)) {
    throw new Error(`rank-watch-sites.json must have sites[]: ${filePath}`);
  }
  return raw;
}

/**
 * @param {string} repo
 * @param {{ enabledOnly?: boolean }} [opts]
 */
export function listRankWatchSites(repo, opts = {}) {
  const { sites } = loadRankWatchSites(repo);
  const enabledOnly = opts.enabledOnly !== false;
  return sites.filter((s) => {
    if (!s?.id || !s?.origin || !s?.gscSiteUrl) return false;
    if (enabledOnly && s.enabled === false) return false;
    return true;
  });
}

/**
 * @param {string} repo
 * @param {string} siteId
 */
export function findRankWatchSite(repo, siteId) {
  const id = String(siteId || "").trim();
  const hit = listRankWatchSites(repo, { enabledOnly: false }).find(
    (s) => s.id === id,
  );
  if (!hit) {
    throw new Error(`Unknown rank-watch siteId: ${siteId}`);
  }
  return hit;
}

/**
 * Resolve SEO data file paths for legacy root or --site-id layout.
 * @param {string} repo
 * @param {{ siteId?: string|null, historyRel?: string|null, candidatesRel?: string|null }} [opts]
 */
export function resolveSeoDataPaths(repo, opts = {}) {
  const siteId = opts.siteId ? String(opts.siteId).trim() : "";
  if (siteId) {
    const p = siteSeoPaths(repo, siteId);
    return {
      siteId,
      watchwordsPath: p.watchwords,
      historyPath: p.rankHistory,
      candidatesPath: p.discoveredCandidates,
      inspectionPath: p.indexInspection,
      inspectionUrlsPath: p.inspectionUrls,
    };
  }
  return {
    siteId: null,
    watchwordsPath: path.join(repo, "data/seo/watchwords.json"),
    historyPath: path.resolve(
      repo,
      opts.historyRel || "data/seo/rank-history.json",
    ),
    candidatesPath: path.resolve(
      repo,
      opts.candidatesRel || "data/seo/discovered-candidates.json",
    ),
    inspectionPath: path.join(repo, "data/seo/index-inspection.json"),
    inspectionUrlsPath: path.join(repo, "data/seo/inspection-urls.json"),
  };
}
