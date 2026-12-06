import { describe, expect, it, vi } from "vitest";
import {
  isTransientSupabaseError,
  withRetry,
  withSupabaseRetry,
} from "../../../scripts/lib/retrySupabase.mjs";

describe("isTransientSupabaseError", () => {
  it("detects Cloudflare 522 HTML message", () => {
    const html =
      '<!DOCTYPE html><title>supabase.co | 522: Connection timed out</title>';
    expect(isTransientSupabaseError({ message: html })).toBe(true);
  });

  it("detects status codes", () => {
    expect(isTransientSupabaseError({ status: 522 })).toBe(true);
    expect(isTransientSupabaseError({ statusCode: 503 })).toBe(true);
    expect(isTransientSupabaseError({ code: 429 })).toBe(true);
  });

  it("detects network-ish messages", () => {
    expect(isTransientSupabaseError(new Error("fetch failed"))).toBe(true);
    expect(isTransientSupabaseError({ message: "ETIMEDOUT" })).toBe(true);
  });

  it("rejects ordinary PostgREST errors", () => {
    expect(
      isTransientSupabaseError({
        code: "PGRST116",
        message: "JSON object requested, multiple (or no) rows returned",
      }),
    ).toBe(false);
    expect(isTransientSupabaseError({ message: "duplicate key" })).toBe(false);
  });
});

describe("withRetry", () => {
  it("retries transient failures then succeeds", async () => {
    const sleepFn = vi.fn(async () => undefined);
    const onRetry = vi.fn();
    let calls = 0;
    const result = await withRetry(
      async () => {
        calls += 1;
        if (calls < 3) {
          throw { message: "Connection timed out", status: 522 };
        }
        return "ok";
      },
      {
        retries: 5,
        baseDelayMs: 10,
        maxDelayMs: 40,
        sleepFn,
        onRetry,
        label: "test",
      },
    );

    expect(result).toBe("ok");
    expect(calls).toBe(3);
    expect(onRetry).toHaveBeenCalledTimes(2);
    expect(sleepFn).toHaveBeenCalled();
  });

  it("does not retry non-transient errors", async () => {
    const sleepFn = vi.fn(async () => undefined);
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls += 1;
          throw { message: "duplicate key", code: "23505" };
        },
        { retries: 5, sleepFn, label: "test" },
      ),
    ).rejects.toMatchObject({ message: "duplicate key" });
    expect(calls).toBe(1);
    expect(sleepFn).not.toHaveBeenCalled();
  });
});

describe("withSupabaseRetry", () => {
  it("throws when supabase returns error and retries on 522", async () => {
    const sleepFn = vi.fn(async () => undefined);
    let calls = 0;
    const result = await withSupabaseRetry(
      "probe",
      async () => {
        calls += 1;
        if (calls === 1) {
          return {
            data: null,
            error: { message: "522: Connection timed out" },
          };
        }
        return { data: [{ id: 1 }], error: null };
      },
      { retries: 3, baseDelayMs: 5, sleepFn },
    );

    expect(result.data).toEqual([{ id: 1 }]);
    expect(calls).toBe(2);
  });
});
