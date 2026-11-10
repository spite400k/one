import { describe, expect, it, vi } from "vitest";

const createClient = vi.fn(() => ({ client: "browser" }));

vi.mock("@supabase/supabase-js", () => ({
  createClient,
}));

describe("supabaseClient", () => {
  it("creates browser client with anon key", async () => {
    vi.resetModules();
    const mod = await import("@/lib/supabaseClient");
    expect(createClient).toHaveBeenCalledWith(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );
    expect(mod.supabase).toEqual({ client: "browser" });
  });
});
