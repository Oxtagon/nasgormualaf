"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

type Point = { label: string; masuk: number; keluar: number };

type Props = {
  data: Point[];
  interval: number;
};

export function CashChart({ data, interval }: Props) {
  return (
    <div className="mt-2 h-[164px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 0, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#EFD9B8" strokeWidth={1.5} />
          <XAxis
            dataKey="label"
            interval={interval}
            tickLine={false}
            axisLine={{ stroke: "#EFD9B8", strokeWidth: 1.5 }}
            tick={{ fontSize: 13, fill: "#5E4637" }}
            tickMargin={8}
          />
          <YAxis
            domain={[0, 800]}
            ticks={[0, 200, 400, 600, 800]}
            tickLine={false}
            axisLine={false}
            width={44}
            tick={{ fontSize: 13, fill: "#5E4637" }}
          />
          <Line
            type="linear"
            dataKey="masuk"
            stroke="#1D5FA8"
            strokeWidth={4}
            dot={{ r: 5, fill: "#FFF8EA", stroke: "#1D5FA8", strokeWidth: 3 }}
          />
          <Line
            type="linear"
            dataKey="keluar"
            stroke="#B3380B"
            strokeWidth={4}
            strokeDasharray="7 7"
            dot={{ r: 6, fill: "#FFFFFF", stroke: "#B3380B", strokeWidth: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
