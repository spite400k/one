"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildAffiliateClickDailyChartData,
  type AffiliateClickDailyRow,
} from "@/lib/ranking/affiliateClickRankingShared";

const LINE_COLORS = [
  "#f43f5e",
  "#38bdf8",
  "#a3e635",
  "#fbbf24",
  "#c084fc",
  "#fb7185",
  "#2dd4bf",
];

type Props = {
  rows: AffiliateClickDailyRow[];
  days: number;
};

export default function AffiliateClickDailyChart({ rows, days }: Props) {
  const { series, points } = buildAffiliateClickDailyChartData(rows);

  if (series.length === 0) {
    return (
      <p className="rounded-xl border border-site-border bg-site-surface px-4 py-8 text-center text-sm text-site-muted">
        直近{days}日のクリックデータがありません
      </p>
    );
  }

  return (
    <div
      className="h-80 w-full rounded-xl border border-site-border bg-site-surface p-3 sm:p-4"
      data-testid="affiliate-click-daily-chart"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
          <XAxis
            dataKey="day"
            tick={{ fill: "#a3a3a3", fontSize: 11 }}
            tickFormatter={(v: string) => v.slice(5)}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#a3a3a3", fontSize: 11 }}
            width={36}
            label={{
              value: "クリック数",
              angle: -90,
              position: "insideLeft",
              style: { fill: "#737373", fontSize: 11 },
            }}
          />
          <Tooltip
            contentStyle={{
              background: "#171717",
              border: "1px solid #404040",
              borderRadius: 8,
            }}
            labelStyle={{ color: "#e5e5e5" }}
          />
          <Legend />
          {series.map((s, i) => (
            <Line
              key={s.content_id}
              type="monotone"
              dataKey={s.content_id}
              name={s.title.length > 18 ? `${s.title.slice(0, 18)}…` : s.title}
              stroke={LINE_COLORS[i % LINE_COLORS.length]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
