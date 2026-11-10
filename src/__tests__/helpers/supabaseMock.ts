import { beforeEach, vi } from "vitest";

const mockFrom = vi.fn();

function makeAwaitableChain(result: unknown = { data: [], error: null }) {
  const chain: Record<string, unknown> = {};
  for (const method of [
    "select",
    "eq",
    "update",
    "or",
    "neq",
    "limit",
    "lte",
    "gte",
    "order",
  ]) {
    chain[method] = vi.fn(() => chain);
  }
  chain.then = (onFulfilled: (value: unknown) => unknown) =>
    Promise.resolve(result).then(onFulfilled);
  return chain;
}

function chainable(result?: unknown) {
  const chain = makeAwaitableChain(result);
  mockFrom.mockReturnValue(chain);
  return chain;
}

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

export { chainable, makeAwaitableChain, mockFrom };

beforeEach(() => {
  vi.clearAllMocks();
  chainable();
});
