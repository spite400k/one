"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

type Props = {
  content?: number;
  emotion?: number;
  attraction?: number;
  axis1?: number;
  axis2?: number;
  axis1Label?: string;
  axis2Label?: string;
};

export default function ScoreRadar({
  content,
  emotion,
  attraction,
  axis1,
  axis2,
  axis1Label,
  axis2Label,
}: Props) {
  const data = [
    { subject: "内容力", score: content ?? 0 },
    { subject: "感情", score: emotion ?? 0 },
    { subject: "魅力", score: attraction ?? 0 },
    { subject: axis1Label ?? "ジャンル軸1", score: axis1 ?? 0 },
    { subject: axis2Label ?? "ジャンル軸2", score: axis2 ?? 0 },
  ];

  return (
    <div className="w-full h-52">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="70%">
          <PolarGrid />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fontSize: 10 }} 
            tickFormatter={(value) =>
              value.length > 8 ? value.slice(0, 8) + "…" : value
            }
          />
          <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
          <Radar
            dataKey="score"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.6}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}