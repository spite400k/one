/**
 * ハードコードされた dark neutral を site-* トークンへ置換（appearance 連動）。
 * 実行: node scripts/migrate-theme-classes.mjs
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = join(process.cwd(), "src");
const EXTS = new Set([".tsx", ".ts", ".css"]);

/** 長い／特殊パターンを先に */
const RULES = [
  [/bg-neutral-900\/80/g, "bg-site-surface/90"],
  [/bg-neutral-900\/70/g, "bg-site-surface/80"],
  [/bg-neutral-900\/60/g, "bg-site-surface/80"],
  [/bg-neutral-900\/50/g, "bg-site-surface/70"],
  [/open:bg-neutral-900\/80/g, "open:bg-site-surface"],
  [/open:bg-neutral-900/g, "open:bg-site-surface"],
  [/bg-neutral-900/g, "bg-site-surface"],
  [/bg-neutral-950\/90/g, "bg-site-bg/90"],
  [/bg-neutral-950\/85/g, "bg-site-bg/85"],
  [/bg-neutral-950\/80/g, "bg-site-bg/80"],
  [/bg-neutral-950\/60/g, "bg-site-bg/60"],
  [/bg-neutral-950\/50/g, "bg-site-bg/50"],
  [/bg-neutral-950\/40/g, "bg-site-bg/40"],
  [/bg-neutral-950\/20/g, "bg-site-bg/20"],
  [/via-neutral-950\/85/g, "via-site-bg/85"],
  [/via-neutral-950\/80/g, "via-site-bg/80"],
  [/via-neutral-950\/60/g, "via-site-bg/60"],
  [/via-neutral-950\/40/g, "via-site-bg/40"],
  [/via-neutral-950\/20/g, "via-site-bg/20"],
  [/via-neutral-950\/10/g, "via-site-bg/10"],
  [/from-neutral-950\/90/g, "from-site-bg/90"],
  [/from-neutral-950/g, "from-site-bg"],
  [/to-neutral-950/g, "to-site-bg"],
  [/via-neutral-950/g, "via-site-bg"],
  [/to-neutral-900/g, "to-site-surface"],
  [/from-neutral-900/g, "from-site-surface"],
  [/via-neutral-900\/80/g, "via-site-surface/80"],
  [/via-neutral-900/g, "via-site-surface"],
  [/ring-offset-neutral-950/g, "ring-offset-site-bg"],
  [/bg-neutral-950/g, "bg-site-bg"],
  [/hover:bg-neutral-800/g, "hover:bg-site-hover"],
  [/bg-neutral-800\/60/g, "bg-site-hover/80"],
  [/bg-neutral-800/g, "bg-site-hover"],
  [/border-white\/20/g, "border-site-border"],
  [/border-white\/15/g, "border-site-border"],
  [/border-white\/10/g, "border-site-border"],
  [/border-white\/5/g, "border-site-border"],
  [/ring-white\/20/g, "ring-site-border"],
  [/ring-white\/10/g, "ring-site-border"],
  [/ring-white\/5/g, "ring-site-border"],
  [/hover:text-neutral-100/g, "hover:text-site-fg"],
  [/hover:text-neutral-200/g, "hover:text-site-fg"],
  [/text-neutral-100/g, "text-site-fg"],
  [/text-neutral-200/g, "text-site-fg"],
  [/text-neutral-300/g, "text-site-muted"],
  [/text-neutral-400/g, "text-site-muted"],
  [/placeholder:text-neutral-500/g, "placeholder:text-site-muted"],
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (EXTS.has(extname(p))) out.push(p);
  }
  return out;
}

let changedFiles = 0;
let totalHits = 0;

for (const file of walk(ROOT)) {
  // admin は常時ダーク寄りでよいが、トークン化しても害は少ない
  let src = readFileSync(file, "utf8");
  const before = src;
  let hits = 0;
  for (const [re, to] of RULES) {
    src = src.replace(re, () => {
      hits += 1;
      return to;
    });
  }
  if (src !== before) {
    writeFileSync(file, src, "utf8");
    changedFiles += 1;
    totalHits += hits;
    console.log(`${hits}\t${file.replace(process.cwd() + "\\", "")}`);
  }
}

console.log(`done: ${changedFiles} files, ${totalHits} replacements`);
