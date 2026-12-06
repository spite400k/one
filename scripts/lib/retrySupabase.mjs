/**
 * Transient Supabase / Cloudflare failures (522 HTML pages, timeouts, etc.).
 */

const TRANSIENT_STATUS = new Set([408, 425, 429, 500, 502, 503, 504, 521, 522, 523, 524]);

const TRANSIENT_MESSAGE =
  /522|521|523|524|connection timed out|cloudflare|<!DOCTYPE html>|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|fetch failed|socket hang up|network error|gateway timeout|bad gateway|service unavailable/i;

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @param {unknown} err
 * @returns {boolean}
 */
export function isTransientSupabaseError(err) {
  if (err == null) return false;

  if (typeof err === "string") {
    return TRANSIENT_MESSAGE.test(err);
  }

  if (typeof err !== "object") return false;

  const record = /** @type {Record<string, unknown>} */ (err);
  const status = Number(
    record.status ?? record.statusCode ?? record.code ?? Number.NaN,
  );
  if (Number.isFinite(status) && TRANSIENT_STATUS.has(status)) return true;

  const parts = [record.message, record.error, record.details, record.hint]
    .filter((v) => v != null)
    .map(String);

  if (parts.some((p) => TRANSIENT_MESSAGE.test(p))) return true;

  // supabase-js sometimes stringifies the whole HTML body as the error value
  try {
    return TRANSIENT_MESSAGE.test(JSON.stringify(err));
  } catch {
    return false;
  }
}

/**
 * @template T
 * @param {() => Promise<T>} fn
 * @param {{
 *   retries?: number,
 *   baseDelayMs?: number,
 *   maxDelayMs?: number,
 *   label?: string,
 *   sleepFn?: (ms: number) => Promise<void>,
 *   isTransient?: (err: unknown) => boolean,
 *   onRetry?: (info: { attempt: number, retries: number, delayMs: number, error: unknown }) => void,
 * }} [options]
 * @returns {Promise<T>}
 */
export async function withRetry(fn, options = {}) {
  const {
    retries = 5,
    baseDelayMs = 2000,
    maxDelayMs = 30000,
    label = "op",
    sleepFn = sleep,
    isTransient = isTransientSupabaseError,
    onRetry,
  } = options;

  let lastError;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (!isTransient(err) || attempt >= retries) {
        throw err;
      }
      const delayMs = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
      if (onRetry) {
        onRetry({ attempt, retries, delayMs, error: err });
      } else {
        const preview = String(
          /** @type {{ message?: unknown }} */ (err)?.message ?? err,
        ).slice(0, 120);
        console.warn(
          `[retry] ${label} attempt ${attempt}/${retries} transient failure; wait ${delayMs}ms — ${preview}`,
        );
      }
      await sleepFn(delayMs);
    }
  }
  throw lastError;
}

/**
 * Run a supabase-js call that returns `{ data, error }` and throw on error.
 * Retries when the error looks transient (Cloudflare 522 HTML, timeouts, …).
 *
 * @template T
 * @param {string} label
 * @param {() => Promise<{ data: T, error: unknown, count?: number | null }>} run
 * @param {Omit<Parameters<typeof withRetry>[1], "label">} [options]
 * @returns {Promise<{ data: T, error: null, count?: number | null }>}
 */
export async function withSupabaseRetry(label, run, options = {}) {
  return withRetry(
    async () => {
      const result = await run();
      if (result?.error) throw result.error;
      return result;
    },
    { ...options, label },
  );
}
