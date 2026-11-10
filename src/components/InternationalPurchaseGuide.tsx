"use client";

import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CreditCard,
  ExternalLink,
  HelpCircle,
  Package,
  Search,
  ShoppingCart,
  UserPlus,
} from "lucide-react";
import {
  buildPlayAsiaGiftCardUrl,
  buildZenMarketPortalUrl,
} from "@/lib/internationalAffiliate";

function StepList({
  steps,
}: {
  steps: { title: string; body: string }[];
}) {
  return (
    <ol className="space-y-4">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-3">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white"
            aria-hidden
          >
            {i + 1}
          </span>
          <div>
            <p className="font-semibold text-neutral-100">{step.title}</p>
            <p className="mt-1 text-sm text-neutral-300 leading-relaxed">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function SectionCard({
  id,
  icon: Icon,
  title,
  subtitle,
  children,
  accent = "sky",
}: {
  id: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  title: string;
  subtitle?: string;
  children: ReactNode;
  accent?: "sky" | "amber";
}) {
  const iconBg = accent === "sky" ? "bg-sky-500/15 text-sky-300" : "bg-amber-500/15 text-amber-300";

  return (
    <section id={id} className="elev-1 scroll-mt-28 p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className={`rounded-xl p-2.5 ${iconBg}`}>
          <Icon size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-neutral-100">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-sm text-neutral-300 leading-relaxed">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="elev-2 group open:ring-white/20">
      <summary className="cursor-pointer list-none px-4 py-3 font-medium text-neutral-100 flex items-center gap-2 [&::-webkit-details-marker]:hidden">
        <HelpCircle size={16} className="text-sky-400 shrink-0" />
        {q}
      </summary>
      <p className="px-4 pb-4 text-sm text-neutral-300 leading-relaxed border-t border-white/10 pt-3">
        {a}
      </p>
    </details>
  );
}

function ExternalCta({
  href,
  label,
  variant = "primary",
}: {
  href: string;
  label: string;
  variant?: "primary" | "secondary";
}) {
  const base =
    variant === "primary"
      ? "bg-sky-600 text-white hover:bg-sky-700"
      : "border border-amber-500/40 bg-neutral-900 text-amber-300 hover:bg-amber-500/10";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${base}`}
    >
      {label}
      <ExternalLink size={16} />
    </a>
  );
}

export default function InternationalPurchaseGuide() {
  const zenPortal = buildZenMarketPortalUrl();
  const playAsiaGift = buildPlayAsiaGiftCardUrl("general");

  return (
    <article className="mx-auto max-w-3xl pb-16 text-neutral-200">
      <header className="mb-8 overflow-hidden rounded-2xl border border-sky-500/30 bg-linear-to-br from-sky-500/10 via-neutral-900 to-amber-500/10 px-6 py-8 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-sky-300/90">
          海外用户 / 新手指南
        </p>
        <h1 className="mt-2 text-2xl font-bold text-neutral-100 md:text-3xl">
          ZenMarket 与 Play-Asia 使用教程
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300 md:text-base">
          面向从未使用过日本代购、礼品卡平台的朋友。本站商品页仅提供 FANZA / DMM
          官方购买链接；下列内容是独立平台的一般使用说明（非联盟广告）。
        </p>
        <nav className="mt-5 flex flex-wrap gap-2 text-xs font-medium" aria-label="页面目录">
          {[
            ["#overview", "两个平台是什么"],
            ["#zenmarket", "ZenMarket 教程"],
            ["#playasia", "Play-Asia 教程"],
            ["#together", "如何配合使用"],
            ["#faq", "常见问题"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border border-sky-500/30 bg-neutral-900 px-3 py-1 text-sky-300 hover:bg-sky-500/10"
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-6">
        <SectionCard
          id="overview"
          icon={BookOpen}
          title="先搞清楚：两个平台分别做什么？"
          subtitle="它们解决的是不同问题，很多情况下会一起用到。"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-4">
              <p className="font-bold text-sky-300">ZenMarket（代购）</p>
              <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
                日本老牌代购服务。代你在乐天、Mercari、Amazon Japan 等店铺下单，并寄送到你的海外地址。适合购买实体商品。
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
              <p className="font-bold text-amber-300">Play-Asia（游戏网店）</p>
              <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
                亚洲知名游戏与数字商品网店。可搜索游戏、周边，也可购买日本区礼品卡 / 点卡，为 Nintendo eShop、PSN、Steam 等账号充值后再去官方商店消费。
              </p>
            </div>
          </div>
          <p className="mt-4 rounded-lg border border-dashed border-white/10 bg-neutral-900 px-4 py-3 text-sm text-neutral-300">
            <strong className="text-neutral-100">与本站的关系：</strong>
            本站是资讯导航站，不处理付款与发货。商品详情的购买按钮仅跳转 FANZA / DMM
            官方。代购与点卡流程请自行在各平台官网操作。
          </p>
        </SectionCard>

        <SectionCard
          id="zenmarket"
          icon={Package}
          title="ZenMarket 新手指南"
          subtitle="从注册到收货的完整流程。"
          accent="sky"
        >
          <StepList
            steps={[
              {
                title: "注册账号",
                body: "打开 ZenMarket 官网，使用邮箱注册并验证。建议先阅读平台的费用说明（商品价格、国际运费、手续费等）。",
              },
              {
                title: "在本站确认作品信息",
                body: "浏览漫画、小说、写真等商品页，记下标题等信息。购买请使用页面上的 FANZA / DMM 官方按钮。",
              },
              {
                title: "在 ZenMarket 自行搜索",
                body: "打开下方官网入口，在乐天 / Mercari 等店铺中手动搜索。请仔细核对标题、封面、价格。",
              },
              {
                title: "选择商品并加入购物车",
                body: "在 ZenMarket 页面点击心仪的商品，确认规格（全新 / 二手、套装等）后加入购物车。若有疑问可使用平台客服。",
              },
              {
                title: "提交代购订单并付款",
                body: "在购物车中确认国际配送方式、填写海外收货地址。按平台提示充值余额或使用支付宝、微信支付等（以 ZenMarket 当时支持的方式为准）完成支付。",
              },
              {
                title: "等待代购与发货",
                body: "ZenMarket 会在日本国内下单。可在「我的订单」查看进度；商品入库后会按你选择的物流方式寄出，留意邮件与站内通知。",
              },
            ]}
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <ExternalCta href={zenPortal} label="打开 ZenMarket 官网" />
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-neutral-300 hover:bg-neutral-800"
            >
              去本站挑选作品
            </Link>
          </div>
        </SectionCard>

        <SectionCard
          id="playasia"
          icon={CreditCard}
          title="Play-Asia 新手指南"
          subtitle="作品搜索与日区点卡购买。"
          accent="amber"
        >
          <h3 className="mb-3 text-sm font-bold text-neutral-100">A. 按作品名搜索（游戏、周边等）</h3>
          <StepList
            steps={[
              {
                title: "注册 Play-Asia 账号",
                body: "在官网注册并填写收货邮箱。数字商品（点卡等）通常会发到账号或邮箱。",
              },
              {
                title: "在官网自行搜索",
                body: "打开 Play-Asia，用作品名搜索。在结果中确认是否为日区版本、是否现货。",
              },
              {
                title: "加入购物车并结账",
                body: "选择配送方式（实体）或数字交付方式（点卡）。支持信用卡、PayPal 等，具体以结账页为准。",
              },
              {
                title: "查收订单",
                body: "在「My Account」→「Order History」查看状态。实体商品等待物流；数字商品在页面或邮件中获取兑换码。",
              },
            ]}
          />

          <h3 className="mb-3 mt-8 text-sm font-bold text-neutral-100">
            B. 购买日本区礼品卡 / 点卡（无法直接付日币时）
          </h3>
          <StepList
            steps={[
              {
                title: "确认自己需要哪种点卡",
                body: "例如 Nintendo eShop 日区、PlayStation 日区、Steam 日区钱包。",
              },
              {
                title: "在 Play-Asia 选择面值",
                body: "点击下方礼品卡入口，选择合适面额。注意仅「日本区 / Japan」版本可在日区账号使用。",
              },
              {
                title: "付款并获取兑换码",
                body: "完成支付后，在订单详情或邮件中查看卡号与 PIN。请勿将兑换码泄露给他人。",
              },
              {
                title: "在官方商店兑换",
                body: "前往对应平台的日区商店（如 eShop、PS Store）输入代码充值，再用余额前往 DMM 官方站购买。",
              },
            ]}
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <ExternalCta
              href={playAsiaGift}
              label="查看日本礼品卡 / 点卡"
              variant="secondary"
            />
          </div>
        </SectionCard>

        <SectionCard
          id="together"
          icon={ShoppingCart}
          title="如何配合本站与两个平台？"
        >
          <ul className="space-y-4 text-sm text-neutral-300">
            <li className="flex gap-3 rounded-xl bg-neutral-800/60 p-4">
              <Search className="shrink-0 text-sky-400" size={20} />
              <div>
                <p className="font-semibold text-neutral-100">想买实体版 / 日亚同款</p>
                <p className="mt-1 leading-relaxed">
                  在本站确认作品信息 → 自行打开 ZenMarket 搜索 → 在结果中挑选最接近的商品 → 代购下单。
                </p>
              </div>
            </li>
            <li className="flex gap-3 rounded-xl bg-neutral-800/60 p-4">
              <CreditCard className="shrink-0 text-amber-400" size={20} />
              <div>
                <p className="font-semibold text-neutral-100">想在 DMM 买数字内容但没有日卡</p>
                <p className="mt-1 leading-relaxed">
                  先用 Play-Asia 购买日区点卡并充值到对应账号 → 再前往 DMM 官方站用余额购买（本站「前往 DMM」按钮可跳转）。
                </p>
              </div>
            </li>
            <li className="flex gap-3 rounded-xl bg-neutral-800/60 p-4">
              <UserPlus className="shrink-0 text-neutral-400" size={20} />
              <div>
                <p className="font-semibold text-neutral-100">第一次使用</p>
                <p className="mt-1 leading-relaxed">
                  建议两个平台都先注册，从小额商品或低面额点卡试单，熟悉运费、税费与到账时间后再买高价商品。
                </p>
              </div>
            </li>
          </ul>
        </SectionCard>

        <section
          id="faq"
          className="scroll-mt-28 rounded-2xl border border-white/10 bg-neutral-900 p-6 shadow-sm"
        >
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-neutral-100">
            <HelpCircle className="text-sky-400" size={22} />
            常见问题
          </h2>
          <div className="space-y-2">
            <FaqItem
              q="为什么 ZenMarket 搜到的和 DMM 不完全一样？"
              a="ZenMarket 搜索的是乐天、Mercari 等第三方店铺，并非 DMM 官网库存。请以标题、ISBN、封面自行核对。电子书等仅在 DMM 销售的数字商品通常无法通过代购获得。"
            />
            <FaqItem
              q="支付宝 / 微信一定能用吗？"
              a="取决于各平台当时的支付渠道与你的账号地区。请以结账页面实际显示的付款方式为准。"
            />
            <FaqItem
              q="Play-Asia 点卡买错区服怎么办？"
              a="礼品卡区服不可互通。购买前务必确认商品说明为 Japan / 日本区。兑换前再次核对账号所在地区。"
            />
            <FaqItem
              q="本站会收取代购费用吗？"
              a="不会。本站不通过 ZenMarket / Play-Asia 收取联盟报酬。交易与售后由各平台负责。如有订单问题请直接联系对方客服。"
            />
            <FaqItem
              q="商品页没有海外代购搜索按钮？"
              a="是的。商品页仅保留 FANZA / DMM 官方购买链接。代购与点卡请参考本页并自行在各平台操作。"
            />
          </div>
        </section>

        <aside className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          <AlertCircle className="shrink-0 text-amber-400" size={20} />
          <p className="leading-relaxed">
            <strong>免责声明：</strong>
            本页内容仅供参考，平台界面、费用与政策可能随时变更。数字商品、成人向内容的购买与进口请遵守您所在地区的法律法规。链接跳转至第三方网站，请自行判断风险。
          </p>
        </aside>
      </div>
    </article>
  );
}
