import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

function createSupabaseBrowser(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required",
    );
  }
  return createClient(url, key);
}

function getSupabaseBrowser(): SupabaseClient {
  if (!client) {
    client = createSupabaseBrowser();
  }
  return client;
}

/**
 * クライアントコンポーネント専用（anon キー）。
 * 初回アクセス時に初期化する。
 */
export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const value = Reflect.get(getSupabaseBrowser(), prop, receiver);
    return typeof value === "function"
      ? value.bind(getSupabaseBrowser())
      : value;
  },
});
