// supabase/migrations を DB に適用するヘルパー
//
// 使い方:
//   npm run db:push              → migration を適用
//   npm run db:push -- --dry-run → 適用対象の確認のみ（DB は変更しない）
//
// 接続情報は次の優先順位で解決する:
//   1. DATABASE_URL（.env.local / .env）
//      ダッシュボード > Connect の接続文字列をそのまま設定する（pooler 推奨）
//   2. SUPABASE_DB_PASSWORD + NEXT_PUBLIC_SUPABASE_URL（.env.local / .env）
//      → postgresql://postgres:***@db.<ref>.supabase.co:5432/postgres を組み立てる
//        （direct 接続は IPv6。届かないネットワークでは 1. の pooler URL を使う）
//   3. supabase link 済みプロジェクト（--linked）
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import dotenv from "dotenv";

const root = process.cwd();

// .env.local を優先し、無いキーは .env で補完
dotenv.config({ path: path.join(root, ".env.local") });
dotenv.config({ path: path.join(root, ".env") });

function resolveConnectionArgs() {
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl) {
    console.log("[db:push] DATABASE_URL を使用します");
    return ["--db-url", dbUrl];
  }

  const password = process.env.SUPABASE_DB_PASSWORD;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (password && supabaseUrl) {
    const ref = new URL(supabaseUrl).hostname.split(".")[0];
    const url = `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`;
    console.log(`[db:push] SUPABASE_DB_PASSWORD から接続 URL を構築しました (project: ${ref})`);
    return ["--db-url", url];
  }

  if (existsSync(path.join(root, "supabase", ".temp", "project-ref"))) {
    console.log("[db:push] supabase link 済みプロジェクトを使用します (--linked)");
    return ["--linked"];
  }

  console.error(
    [
      "[db:push] 接続情報が見つかりません。次のいずれかを設定してください:",
      "  1. .env.local に DATABASE_URL（ダッシュボード > Connect の接続文字列）",
      "  2. .env.local に SUPABASE_DB_PASSWORD（NEXT_PUBLIC_SUPABASE_URL と併用）",
      "  3. supabase link --project-ref <ref> を実行しておく",
    ].join("\n")
  );
  process.exit(1);
}

const extraArgs = process.argv.slice(2); // 例: --dry-run
const args = ["db", "push", "--yes", ...resolveConnectionArgs(), ...extraArgs];

console.log(`[db:push] supabase ${args.map((a) => (a.startsWith("postgresql://") ? "<db-url>" : a)).join(" ")}`);

let result = spawnSync("supabase", args, { stdio: "inherit" });
if (result.error && result.error.code === "ENOENT") {
  // Windows で supabase が .cmd の場合などは shell 経由で再試行
  result = spawnSync("supabase", args, { stdio: "inherit", shell: true });
}

if (result.error) {
  console.error("[db:push] supabase CLI の起動に失敗しました。インストールされているか確認してください。");
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
