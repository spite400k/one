import InternationalPurchaseGuide from "@/components/InternationalPurchaseGuide";
import { generatePageMeta } from "@/lib/metadata";

const { metadata } = generatePageMeta({
  pageTitle: "ZenMarket・Play-Asia 新手指南",
  path: "/guide/international-purchase",
  description:
    "从未使用过日本代购？按步骤说明 ZenMarket 与 Play-Asia 的注册、搜索与付款。本站商品页仅提供 FANZA / DMM 官方购买链接。",
});

export { metadata };

export default function InternationalPurchaseGuidePage() {
  return <InternationalPurchaseGuide />;
}
