import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

const BUILD_PLACEHOLDER_URL = "http://127.0.0.1:54321";
const BUILD_PLACEHOLDER_KEY = "build-placeholder-service-role-key";

function isProductionBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function createSupabaseServer(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    // next build の SSG では env 未設定のプレビューもある。import/初回アクセスで
    // 即死させず、実クエリは各 fetch 側の try/catch で空データにする。
    if (isProductionBuildPhase()) {
      console.warn(
        "[supabaseServer] Missing env during production build; using placeholder client",
      );
      return createClient(BUILD_PLACEHOLDER_URL, BUILD_PLACEHOLDER_KEY);
    }
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required",
    );
  }
  return createClient(url, key);
}

function getSupabaseServer(): SupabaseClient {
  if (!client) {
    client = createSupabaseServer();
  }
  return client;
}

/**
 * サーバー専用 Supabase クライアント（service role）。
 * モジュール評価時には生成せず、初回アクセス時に初期化する（Vercel build の
 * page data 収集で env 未設定でも import だけで落ちないようにする）。
 */
export const supabaseServer: SupabaseClient = new Proxy(
  {} as SupabaseClient,
  {
    get(_target, prop, receiver) {
      const value = Reflect.get(getSupabaseServer(), prop, receiver);
      return typeof value === "function"
        ? value.bind(getSupabaseServer())
        : value;
    },
  },
);
