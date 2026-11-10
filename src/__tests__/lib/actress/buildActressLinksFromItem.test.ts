import { describe, expect, it } from "vitest";
import {
  buildActressLinksFromItem,
  pickActressLinkByName,
} from "@/lib/actress/buildActressLinksFromItem";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("buildActressLinksFromItem", () => {
  it("pairs actress_ids with actress names", () => {
    const links = buildActressLinksFromItem(
      makeDMMItem({
        actress: [{ id: 999, name: "ignored" }, { name: "女優B" }] as unknown as string[],
        actress_ids: "1080873,1085397",
      }),
    );

    expect(links).toEqual([
      { id: 1080873, name: "ignored" },
      { id: 1085397, name: "女優B" },
    ]);
  });

  it("falls back to actress object id when actress_ids missing", () => {
    const links = buildActressLinksFromItem(
      makeDMMItem({
        actress: [{ id: 42, name: "女優A" }] as unknown as string[],
      }),
    );

    expect(links).toEqual([{ id: 42, name: "女優A" }]);
  });

  it("omits entries without valid id", () => {
    const links = buildActressLinksFromItem(
      makeDMMItem({
        actress: ["名前のみ"] as unknown as string[],
      }),
    );

    expect(links).toEqual([]);
  });

  it("picks actress link by display name", () => {
    const links = [
      { id: 1, name: "A" },
      { id: 2, name: "B" },
    ];
    expect(pickActressLinkByName(links, "B")?.id).toBe(2);
    expect(pickActressLinkByName(links, null)?.id).toBe(1);
  });
});
