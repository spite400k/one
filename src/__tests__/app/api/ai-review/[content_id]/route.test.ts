import { beforeEach, describe, expect, it, vi } from "vitest";
import { expectJson } from "@/__tests__/helpers/api";

const withServerPerfMock = vi.fn(async (_label: string, fn: () => Promise<Response>) => fn());
vi.mock("@/lib/serverPerf", () => ({
  withServerPerf: (...args: unknown[]) => withServerPerfMock(...args),
}));

const getGenreConfigMock = vi.fn(() => ({
  axes: [{ key: "a1", label: "A1", weight: 0.5 }, { key: "a2", label: "A2", weight: 0.5 }],
  score_type: "standard",
  review_bias_factor: 1,
}));
vi.mock("@/lib/getGenreConfig", () => ({
  getGenreConfig: (...args: unknown[]) => getGenreConfigMock(...args),
}));

const maybeSingleMock = vi.fn();
const limitMock = vi.fn(() => ({ maybeSingle: maybeSingleMock }));
const orderMock = vi.fn(() => ({ limit: limitMock }));
const eqMock = vi.fn(() => ({ maybeSingle: maybeSingleMock, order: orderMock }));
const selectMock = vi.fn(() => ({ eq: eqMock }));
const fromMock = vi.fn(() => ({ select: selectMock }));
const createClientMock = vi.fn(() => ({ from: fromMock }));

vi.mock("@supabase/supabase-js", () => ({
  createClient: (...args: unknown[]) => createClientMock(...args),
}));

import { GET } from "@/app/api/ai-review/[content_id]/route";

describe("GET /api/ai-review/[content_id]", () => {
  const env = { ...process.env };
  beforeEach(() => {
    vi.clearAllMocks();
    maybeSingleMock.mockReset();
    limitMock.mockReset().mockImplementation(() => ({ maybeSingle: maybeSingleMock }));
    orderMock.mockReset().mockImplementation(() => ({ limit: limitMock }));
    eqMock.mockReset().mockImplementation(() => ({ maybeSingle: maybeSingleMock, order: orderMock }));
    selectMock.mockReset().mockImplementation(() => ({ eq: eqMock }));
    fromMock.mockReset().mockImplementation(() => ({ select: selectMock }));
    createClientMock.mockReset().mockImplementation(() => ({ from: fromMock }));
    process.env.NEXT_PUBLIC_SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.SUPABASE_SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
  });

  it("returns 503 when db env missing", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    await expectJson(res, { status: 503, body: { error: "Server database is not configured" } });
  });

  it("returns 400 when content_id missing", async () => {
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "" }),
    });
    await expectJson(res, { status: 400, body: { error: "contentId missing" } });
  });

  it("returns 404 when item missing", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: null });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    await expectJson(res, { status: 404, body: { error: "Item not found" } });
  });

  it("returns 500 when item query errors", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: "item fail" } });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    await expectJson(res, { status: 500, body: { error: "Failed to load item", detail: "item fail" } });
  });

  it("returns computed review payload", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({
        data: {
          content_id: "abc123",
          ai_total_score: 70,
          review_count: 12,
          release_date: new Date(Date.now() - 7 * 86400_000).toISOString(),
        },
        error: null,
      })
      .mockResolvedValueOnce({ data: { final_score: 80, snapshot_date: "2026-01-01" }, error: null })
      .mockResolvedValueOnce({ data: { service: "ebook", floor: "comic" }, error: null });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { trust_level: string; show_score_badge: boolean };
    expect(body.trust_level).toBe("high");
    expect(body.show_score_badge).toBe(true);
  });

  it("returns 500 on unexpected exception", async () => {
    eqMock.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    await expectJson(res, { status: 500 });
  });

  it("covers hidden and medium trust paths", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({
        data: {
          content_id: "abc123",
          ai_total_score: Number.NaN,
          review_count: 4,
          release_date: new Date(Date.now() - 200 * 86400_000).toISOString(),
        },
        error: null,
      })
      .mockResolvedValueOnce({ data: null, error: { message: "score miss" } })
      .mockResolvedValueOnce({ data: { service: "ebook", floor: "comic" }, error: null });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as {
      score_status: string;
      trust_level: string;
      current_score: number | null;
      popularity_score: number | null;
    };
    expect(body.score_status).toBe("hidden");
    expect(body.trust_level).toBe("medium");
    expect(body.current_score).not.toBeNull();
    expect(body.popularity_score).toBeNull();
  });

  it("covers new and low trust paths", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({
        data: {
          content_id: "abc123",
          ai_total_score: 40,
          review_count: 1,
          release_date: new Date(Date.now() - 10 * 86400_000).toISOString(),
        },
        error: null,
      })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { service: "ebook", floor: "comic" }, error: null });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { score_status: string; trust_level: string };
    expect(body.score_status).toBe("new");
    expect(body.trust_level).toBe("low");
  });

  it("covers fallback developing path and ai error log", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({ data: null, error: { message: "ai fail" } })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { service: "ebook", floor: "comic" }, error: null });
    const res1 = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    await expectJson(res1, { status: 200 });

    maybeSingleMock
      .mockResolvedValueOnce({
        data: {
          content_id: "abc123",
          ai_total_score: 55,
          review_count: 3,
          release_date: new Date(Date.now() - 40 * 86400_000).toISOString(),
        },
        error: null,
      })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { service: "ebook", floor: "comic" }, error: null });
    const res2 = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    const parsed2 = await expectJson(res2, { status: 200 });
    const body2 = parsed2.json as { score_status: string };
    expect(body2.score_status).toBe("developing");
  });

  it("covers stable score status and hidden path for mid-age low reviews", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({
        data: {
          content_id: "abc123",
          ai_total_score: 80,
          review_count: 20,
          release_date: new Date(Date.now() - 60 * 86400_000).toISOString(),
        },
        error: null,
      })
      .mockResolvedValueOnce({ data: { final_score: 80, snapshot_date: "2026-01-01" }, error: null })
      .mockResolvedValueOnce({ data: { service: "ebook", floor: "comic" }, error: null });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { score_status: string };
    expect(body.score_status).toBe("stable");
  });

  it("covers hidden path when days exceed 90 with single review", async () => {
    maybeSingleMock
      .mockResolvedValueOnce({
        data: {
          content_id: "abc123",
          ai_total_score: 60,
          review_count: 1,
          release_date: new Date(Date.now() - 120 * 86400_000).toISOString(),
        },
        error: null,
      })
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { service: "ebook", floor: "comic" }, error: null });
    const res = await GET(new Request("https://www.fanzaportal.com"), {
      params: Promise.resolve({ content_id: "abc123" }),
    });
    const parsed = await expectJson(res, { status: 200 });
    const body = parsed.json as { score_status: string };
    expect(body.score_status).toBe("hidden");
  });
});
