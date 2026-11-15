#!/usr/bin/env node
/**
 * Inspect a fixed URL list with the Search Console URL Inspection API.
 *
 * Writes data/seo/index-inspection.json (one snapshot per UTC day).
 *
 * Usage:
 *   node scripts/seo/fetch_url_inspection.mjs --repo <REPO> --append --site-id <SITE_ID>
 *   node scripts/seo/fetch_url_inspection.mjs --repo <REPO> --append [--site-url URL]
 *   node scripts/seo/fetch_url_inspection.mjs --repo <REPO> --append --fixture <JSON>
 *
 * Fixture: { "results": [ { "inspectionUrl", "inspectionResult" } ] }
 *   or { "results": [ { "url", "error" } ] }
 *
 * Auth: same as fetch_gsc_ranks.mjs
 *   GOOGLE_APPLICATION_CREDENTIALS or GSC_SERVICE_ACCOUNT_JSON
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { hasFlag, parseArg } from "./lib/rankHistory.mjs";
import {
  findRankWatchSite,
  resolveSeoDataPaths,
} from "./lib/siteDataPaths.mjs";
import {
  CANONICAL_ORIGIN,
  inspectionSnapshotDate,
  mapInspectionResult,
  resolveInspectionUrls,
  upsertInspectionSnapshot,
} from "./lib/urlInspection.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
dotenv.config({ path: path.join(repoRoot, ".env.local"), quiet: true });
dotenv.config({ path: path.join(repoRoot, ".env"), quiet: true });

function usage() {
  console.error(`Usage:
  node scripts/seo/fetch_url_inspection.mjs --repo <REPO> --append --site-id <SITE_ID>
       [--site-url URL] [--date YYYY-MM-DD]
  node scripts/seo/fetch_url_inspection.mjs --repo <REPO> --append --fixture <JSON>`);
  process.exit(1);
}

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

async function ensureCredentials() {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return process.env.GOOGLE_APPLICATION_CREDENTIALS;
  }
  const inline = process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (!inline) return null;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gsc-sa-"));
  const file = path.join(dir, "service-account.json");
  fs.writeFileSync(file, inline, "utf8");
  process.env.GOOGLE_APPLICATION_CREDENTIALS = file;
  return file;
}

/**
 * @param {string} siteUrl
 * @param {string} inspectionUrl
 */
async function inspectUrl(siteUrl, inspectionUrl) {
  await ensureCredentials();
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error(
      "Missing GSC credentials. Set GOOGLE_APPLICATION_CREDENTIALS or GSC_SERVICE_ACCOUNT_JSON.",
    );
  }
  const { google } = await import("googleapis");
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
  });
  const searchconsole = google.searchconsole({ version: "v1", auth });
  const res = await searchconsole.urlInspection.index.inspect({
    requestBody: {
      inspectionUrl,
      siteUrl,
      languageCode: "ja-JP",
    },
  });
  return res.data;
}

/**
 * @param {string} fixturePath
 * @param {string[]} urls
 */
function rowsFromFixture(fixturePath, urls) {
  const raw = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  const results = Array.isArray(raw) ? raw : raw.results;
  if (!Array.isArray(results)) {
    throw new Error(`Fixture must be { results: [] }: ${fixturePath}`);
  }
  const byUrl = new Map(
    results.map((row) => [row.inspectionUrl || row.url, row]),
  );
  return urls.map((url) => {
    const row = byUrl.get(url);
    if (!row) {
      return mapInspectionResult(url, null, "missing from fixture");
    }
    if (row.error) return mapInspectionResult(url, row, row.error);
    return mapInspectionResult(url, row);
  });
}

async function main() {
  const argv = process.argv.slice(2);
  if (hasFlag("--help", argv) || hasFlag("-h", argv)) usage();

  const repo = parseArg("--repo", argv) || path.resolve(__dirname, "../..");
  const siteId = parseArg("--site-id", argv);
  const cliSiteUrl = parseArg("--site-url", argv);
  let siteUrl = cliSiteUrl || process.env.GSC_SITE_URL || "";
  let origin = CANONICAL_ORIGIN;
  if (siteId) {
    const entry = findRankWatchSite(repo, siteId);
    siteUrl = cliSiteUrl || entry.gscSiteUrl;
    origin = entry.origin;
  }
  if (!siteUrl) {
    console.error("Missing --site-id or --site-url / GSC_SITE_URL.");
    usage();
  }
  const date = parseArg("--date", argv) || inspectionSnapshotDate();
  const fixture = parseArg("--fixture", argv);
  const append = hasFlag("--append", argv);
  if (!append) {
    console.error("--append is required (index-inspection is append/upsert only).");
    usage();
  }

  const paths = resolveSeoDataPaths(repo, { siteId });
  const urlsPath = paths.inspectionUrlsPath;
  const historyPath = paths.inspectionPath;
  const configured = readJson(urlsPath, []);
  const urls = resolveInspectionUrls(configured, origin);
  if (urls.length === 0) throw new Error("No inspection URLs.");

  console.log(`[fetch_url_inspection] repo=${repo}`);
  if (siteId) console.log(`[fetch_url_inspection] siteId=${siteId}`);
  console.log(`[fetch_url_inspection] site=${siteUrl} date=${date} urls=${urls.length}`);

  /** @type {object[]} */
  let rows;
  if (fixture) {
    rows = rowsFromFixture(path.resolve(fixture), urls);
  } else {
    rows = [];
    for (const url of urls) {
      try {
        const body = await inspectUrl(siteUrl, url);
        const row = mapInspectionResult(url, body);
        rows.push(row);
        console.log(
          `[fetch_url_inspection] ${url} verdict=${row.verdict} coverage=${row.coverageState}`,
        );
      } catch (err) {
        const message = err?.message || String(err);
        rows.push(mapInspectionResult(url, null, message));
        console.error(`[fetch_url_inspection] ${url} failed: ${message}`);
      }
    }
  }

  const failed = rows.filter((row) => row.error).length;
  if (!fixture && failed === rows.length) {
    throw new Error(`All ${rows.length} URL inspections failed.`);
  }

  const snapshot = {
    date,
    siteUrl,
    source: fixture ? "fixture" : "gsc-url-inspection",
    fetchedAt: new Date().toISOString(),
    rows,
  };
  const history = upsertInspectionSnapshot(readJson(historyPath, []), snapshot);
  writeJson(historyPath, history);
  console.log(
    `[fetch_url_inspection] wrote ${historyPath} (snapshots=${history.length}, failed=${failed})`,
  );
}

main().catch((err) => {
  console.error("[fetch_url_inspection] failed:", err?.message || err);
  process.exit(1);
});
