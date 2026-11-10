import { vi } from "vitest";

export const mockFrom = vi.fn();
export const mockRpc = vi.fn();
export const mockStorageFrom = vi.fn();

function makeAwaitableChain(result: unknown = { data: [], error: null }) {
  const chain: Record<string, unknown> = {};
  for (const method of [
    "select",
    "eq",
    "neq",
    "not",
    "in",
    "update",
    "insert",
    "delete",
    "or",
    "limit",
    "lt",
    "lte",
    "gte",
    "order",
    "range",
    "overlaps",
    "ilike",
    "contains",
    "single",
    "maybeSingle",
  ]) {
    chain[method] = vi.fn(() => chain);
  }
  chain.then = (onFulfilled: (value: unknown) => unknown) =>
    Promise.resolve(result).then(onFulfilled);
  return chain;
}

export function chainable(result?: unknown) {
  const chain = makeAwaitableChain(result);
  mockFrom.mockReturnValue(chain);
  return chain;
}

export function mockSupabaseModule() {
  mockStorageFrom.mockReturnValue({
    list: vi.fn().mockResolvedValue({ data: [], error: null }),
    getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: "https://cdn.example.com/x.jpg" } }),
  });

  vi.doMock("@/lib/supabaseServer", () => ({
    supabaseServer: {
      from: (...args: unknown[]) => mockFrom(...args),
      rpc: (...args: unknown[]) => mockRpc(...args),
      storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
    },
  }));
}

export { makeAwaitableChain };
