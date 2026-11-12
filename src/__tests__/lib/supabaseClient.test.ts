import { describe, expect, it, vi } from "vitest";

const createClient = vi.fn(() => ({ from: vi.fn(), client: "browser" }));

vi.mock("@supabase/supabase-js", () => ({
  createClient,
}));

describe("supabaseClient", () => {
  it("does not create client on import", async () => {
    vi.resetModules();
    createClient.mockClear();
    await import("@/lib/supabaseClient");
    expect(createClient).not.toHaveBeenCalled();
  });

  it("creates browser client lazily on first property access", async () => {
    vi.resetModules();
    createClient.mockClear();
    const mod = await import("@/lib/supabaseClient");
    void mod.supabase.from;
    expect(createClient).toHaveBeenCalledWith(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );
  });
});
