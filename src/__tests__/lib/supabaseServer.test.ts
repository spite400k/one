import { describe, expect, it, vi } from "vitest";

const createClient = vi.fn(() => ({ from: vi.fn(), client: "server" }));

vi.mock("@supabase/supabase-js", () => ({
  createClient,
}));

describe("supabaseServer", () => {
  it("does not create client on import", async () => {
    vi.resetModules();
    createClient.mockClear();
    await import("@/lib/supabaseServer");
    expect(createClient).not.toHaveBeenCalled();
  });

  it("creates server client lazily on first property access", async () => {
    vi.resetModules();
    createClient.mockClear();
    const mod = await import("@/lib/supabaseServer");
    void mod.supabaseServer.from;
    expect(createClient).toHaveBeenCalledWith(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    );
  });

  it("uses placeholder client during production build when env missing", async () => {
    vi.resetModules();
    createClient.mockClear();
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const prevPhase = process.env.NEXT_PHASE;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "";
    process.env.NEXT_PHASE = "phase-production-build";
    try {
      const mod = await import("@/lib/supabaseServer");
      void mod.supabaseServer.from;
      expect(createClient).toHaveBeenCalledWith(
        "http://127.0.0.1:54321",
        "build-placeholder-service-role-key",
      );
    } finally {
      process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
      process.env.NEXT_PHASE = prevPhase;
    }
  });
});
