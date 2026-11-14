import { vi } from "vitest";
import React from "react";

vi.mock("@/lib/gtag", () => {
  const trackInternationalAffiliateClick = vi.fn();
  return {
    GA_ID: "G-TEST",
    pageview: vi.fn(),
    event: vi.fn(),
    trackAffiliateClick: vi.fn(),
    trackInternationalAffiliateClick,
    trackInternationalAffiliateClickWithAudience: vi.fn((params) =>
      trackInternationalAffiliateClick(params),
    ),
    purchase: vi.fn(),
  };
});

vi.mock("@/lib/sendAccessLog", () => ({
  sendAccessLog: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("framer-motion", () => {
  const handler = {
    get(_: unknown, prop: string) {
      return ({ children, ...props }: { children?: React.ReactNode }) => {
        const Tag = prop === "default" ? "div" : prop;
        return React.createElement(Tag, props, children);
      };
    },
  };
  return {
    motion: new Proxy({}, handler),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  };
});

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", { "data-testid": "responsive-container" }, children),
  RadarChart: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", { "data-testid": "radar-chart" }, children),
  PolarGrid: () => React.createElement("div"),
  PolarAngleAxis: ({
    tickFormatter,
  }: {
    tickFormatter?: (value: string) => string;
  }) => {
    tickFormatter?.("長いラベル名前テスト用");
    tickFormatter?.("短い");
    return React.createElement("div");
  },
  PolarRadiusAxis: () => React.createElement("div"),
  Radar: () => React.createElement("div"),
  LineChart: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", { "data-testid": "line-chart" }, children),
  Line: () => React.createElement("div"),
  XAxis: () => React.createElement("div"),
  YAxis: () => React.createElement("div"),
  CartesianGrid: () => React.createElement("div"),
  Tooltip: () => React.createElement("div"),
  Legend: () => React.createElement("div"),
}));

const Icon = (props: Record<string, unknown>) =>
  React.createElement("svg", { "data-testid": "lucide-icon", ...props });

vi.mock("lucide-react", () => ({
  AlertCircle: Icon,
  BookOpen: Icon,
  CreditCard: Icon,
  ExternalLink: Icon,
  HelpCircle: Icon,
  Package: Icon,
  Search: Icon,
  ShoppingCart: Icon,
  UserPlus: Icon,
  Home: Icon,
  Film: Icon,
  PenTool: Icon,
  ChevronRight: Icon,
  ChevronDown: Icon,
  ArrowUpCircle: Icon,
  Menu: Icon,
  XCircle: Icon,
  Medal: Icon,
  Heart: Icon,
  Star: Icon,
  Sparkles: Icon,
  ShieldCheck: Icon,
  Wallet: Icon,
  Crown: Icon,
  TrendingUp: Icon,
  TrendingDown: Icon,
  Rocket: Icon,
}));

vi.mock("react-swipeable", () => ({
  useSwipeable: (handlers: Record<string, unknown>) => ({
    ref: () => {},
    ...handlers,
  }),
}));
