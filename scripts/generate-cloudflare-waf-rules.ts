#!/usr/bin/env node
/**
 * botControl / accessGate と同期した Cloudflare WAF カスタムルール式を生成する。
 *
 * Usage:
 *   npm run generate:cloudflare-waf
 *
 * 出力: cloudflare/waf-expressions.json
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildNoiseCountryBotChallengeExpression,
  buildNonJapanVisitorBlockExpression,
  buildSpamCrawlerBlockExpression,
} from "../src/lib/buildCloudflareWafExpression";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const output = {
  generatedAt: new Date().toISOString(),
  description:
    "Cloudflare Dashboard > Security > WAF > Custom rules に貼り付ける式。botControl / accessGate と同期。",
  rules: [
    {
      name: "Block non-Japan visitors",
      action: "Block",
      expression: buildNonJapanVisitorBlockExpression(),
      notes:
        "JP 以外を Block。Googlebot / Bingbot / OAI-SearchBot 等の検索クローラーのみ除外（学習系 AI は含めない）。ダッシュボードへ最優先で追加すること。",
    },
    {
      name: "Block overseas spam crawlers",
      action: "Block",
      expression: buildSpamCrawlerBlockExpression(),
      notes:
        "Yandex / 360 / Baidu / Bytespider 等。Googlebot / Bingbot は allow 句で除外。",
    },
    {
      name: "Challenge noise-country automated clients",
      action: "Managed Challenge",
      expression: buildNoiseCountryBotChallengeExpression(),
      notes:
        "CN/SG/RU/HK からの bot/spider/curl 等。非 JP Block 導入後は冗長だが、段階ロールバック用に残す。",
    },
  ],
};

const outDir = join(root, "cloudflare");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "waf-expressions.json");
writeFileSync(outPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

console.log(`Wrote ${outPath}`);
for (const rule of output.rules) {
  console.log(`\n## ${rule.name} (${rule.action})\n${rule.expression}\n`);
}
