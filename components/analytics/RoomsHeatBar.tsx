"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface RoomsHeatBarProps {
  data: Array<{ room: string; seconds: number }>;
}

export function RoomsHeatBar({ data }: RoomsHeatBarProps) {
  const max = Math.max(...data.map((d) => d.seconds), 1);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="4 4"
            stroke="hsl(var(--border))"
            horizontal={false}
          />
          <XAxis
            type="number"
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="room"
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={120}
          />
          <Tooltip
            cursor={{ fill: "rgba(99,102,241,0.08)" }}
            contentStyle={{
              background: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 12,
              fontSize: 12,
            }}
            formatter={(value: number) => [`${value}s`, "Avg time"]}
          />
          <Bar dataKey="seconds" radius={[0, 8, 8, 0]}>
            {data.map((d, i) => {
              // Heat scale: indigo → violet as seconds approach max
              const t = d.seconds / max;
              const r = Math.round(99 + (139 - 99) * t);
              const g = Math.round(102 + (92 - 102) * t);
              const b = Math.round(241 + (246 - 241) * t);
              return <Cell key={i} fill={`rgb(${r},${g},${b})`} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
