import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGetRequest, expectJson } from "@/__tests__/helpers/api";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

const sendMock = vi.fn();
vi.mock("@aws-sdk/client-s3", () => ({
  S3Client: class {
    send(...args: unknown[]) {
      return sendMock(...args);
    }
  },
  HeadObjectCommand: class {
    input: unknown;
    constructor(input: unknown) {
      this.input = input;
    }
  },
  GetObjectCommand: class {
    input: unknown;
    constructor(input: unknown) {
      this.input = input;
    }
  },
}));

const signedUrlMock = vi.fn();
vi.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: (...args: unknown[]) => signedUrlMock(...args),
}));

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { GET } from "@/app/api/dmm/image/route";

describe("GET /api/dmm/image", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for missing params", async () => {
    const res = await GET(createGetRequest("/api/dmm/image"));
    await expectJson(res, { status: 400 });
  });

  it("returns 400 for invalid params", async () => {
    const res = await GET(createGetRequest("/api/dmm/image?floor=bad&contentId=_"));
    await expectJson(res, { status: 400 });
  });

  it("returns 404 when item not found", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: null, error: null }));
    const res = await GET(createGetRequest("/api/dmm/image?floor=comic&contentId=abc123"));
    await expectJson(res, { status: 404, body: { error: "Item not found" } });
  });

  it("returns signed image urls and skips missing objects", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: { content_id: "abc123" }, error: null }));
    sendMock.mockRejectedValueOnce(new Error("missing"));
    sendMock.mockResolvedValueOnce({});
    signedUrlMock.mockResolvedValueOnce("https://signed/2");
    const res = await GET(createGetRequest("/api/dmm/image?floor=comic&contentId=abc123&total=2"));
    await expectJson(res, { status: 200, body: { images: ["https://signed/2"] } });
  });

  it("returns 500 when url signing fails", async () => {
    mockFrom.mockReturnValueOnce(chainable({ data: { content_id: "abc123" }, error: null }));
    sendMock.mockResolvedValueOnce({});
    signedUrlMock.mockRejectedValueOnce(new Error("sign fail"));
    const res = await GET(createGetRequest("/api/dmm/image?floor=comic&contentId=abc123&total=1"));
    const parsed = await expectJson(res, { status: 500 });
    const body = parsed.json as { error: string };
    expect(body.error).toContain("S3");
  });
});
