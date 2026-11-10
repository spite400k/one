import { describe, expect, it } from "vitest";
import {
  DMM_PREMIUM_FAQ,
  generateDmmPremiumFaqJsonLd,
} from "@/lib/dmmPremium";

describe("dmmPremium", () => {
  it("builds FAQPage JSON-LD from shared FAQ items", () => {
    const jsonLd = generateDmmPremiumFaqJsonLd(
      "https://www.fanzaportal.com/dmm-premium",
    );
    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd.mainEntity).toHaveLength(DMM_PREMIUM_FAQ.length);
    expect(jsonLd.mainEntity[0]).toEqual({
      "@type": "Question",
      name: DMM_PREMIUM_FAQ[0].question,
      acceptedAnswer: {
        "@type": "Answer",
        text: DMM_PREMIUM_FAQ[0].answer,
      },
    });
  });
});
