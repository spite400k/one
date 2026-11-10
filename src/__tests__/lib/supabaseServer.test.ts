import { describe, expect, it, vi } from "vitest";

const createClient = vi.fn(() => ({ client: "server" }));

vi.mock("@supabase/supabase-js", () => ({
  createClient,
}));

describe("supabaseServer", () => {
  it("creates server client with env vars", async () => {
    vi.resetModules();
    const mod = await import("@/lib/supabaseServer");
    expect(createClient).toHaveBeenCalledWith(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    );
    expect(mod.supabaseServer).toEqual({ client: "server" });
  });
});
