import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

function createSupabaseServer(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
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
