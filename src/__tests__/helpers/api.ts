import { expect, vi } from "vitest";

export function createGetRequest(
  path: string,
  init?: { headers?: Record<string, string> },
): Request {
  const url = path.startsWith("http")
    ? path
    : `https://www.fanzaportal.com${path.startsWith("/") ? path : `/${path}`}`;
  return new Request(url, { method: "GET", headers: init?.headers });
}

export function createPostRequest(
  path: string,
  body: unknown,
  init?: { headers?: Record<string, string> },
): Request {
  const url = path.startsWith("http")
    ? path
    : `https://www.fanzaportal.com${path.startsWith("/") ? path : `/${path}`}`;
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...init?.headers },
    body: JSON.stringify(body),
  });
}

export async function parseResponse(res: Response) {
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, json, headers: res.headers };
}

export async function expectJson(
  res: Response,
  expected: { status: number; body?: unknown; header?: Record<string, string> },
) {
  const parsed = await parseResponse(res);
  expect(parsed.status).toBe(expected.status);
  if (expected.body !== undefined) {
    expect(parsed.json).toEqual(expected.body);
  }
  if (expected.header) {
    for (const [key, value] of Object.entries(expected.header)) {
      expect(parsed.headers.get(key)).toBe(value);
    }
  }
  return parsed;
}

export function mockRateLimit(allowed: boolean) {
  vi.doMock("@/lib/apiValidation", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@/lib/apiValidation")>();
    return {
      ...actual,
      checkRateLimit: vi.fn(() => allowed),
    };
  });
}
