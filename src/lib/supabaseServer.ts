import { createClient } from "@supabase/supabase-js";

/** サーバー専用 Supabase クライアント（service role） */
export const supabaseServer = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);
