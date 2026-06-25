// components/TempTrendChart.tsx
// Chart tren suhu enam sensor dari data history Firebase
// ReferenceLine menggunakan mean + 2.2°C (dihitung dinamis dari data),
// bukan garis statis 35°C

"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  SENSOR_COLORS,
  SENSOR_LABELS,
  SENSOR_KEYS,
} from "@/lib/types";
import type { ChartDataPoint, SensorKey, TimeRange } from "@/lib/types";

interface TempTrendChartProps {
  data: ChartDataPoint[];
  range: TimeRange;
}

function formatTick(ts: number, range: TimeRange) {
  const d = new Date(ts * 1000);
  if (range === "today") {
    return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
}

function CustomTooltip({ active, payload, label, range }: any) {
  if (!active || !payload || payload.length === 0) return null;
  const d = new Date(label * 1000);
  const dateStr = d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Hitung mean dari data point ini
  const values = payload.map((p: any) => p.value as number);
  const mean = values.reduce((s: number, v: number) => s + v, 0) / values.length;
  const hotspotThreshold = mean + 2.2;

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl shadow-lg px-3 py-2.5 text-xs">
      <p className="font-mono text-[var(--muted)] mb-1">{dateStr}</p>
      <p className="text-[10px] text-[var(--muted)] mb-1.5">
        Mean: <span className="font-mono text-[var(--foreground)]">{mean.toFixed(1)}°C</span>
        {" "}· Threshold: <span className="font-mono text-red-500">{hotspotThreshold.toFixed(1)}°C</span>
      </p>
      <div className="space-y-1">
        {payload.map((entry: any) => {
          const isHot = entry.value > hotspotThreshold;
          return (
            <div key={entry.dataKey} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                {SENSOR_LABELS[entry.dataKey as SensorKey]}
              </span>
              <span
                className={`font-mono font-medium ${
                  isHot ? "text-red-500" : "text-[var(--foreground)]"
                }`}
              >
                {entry.value.toFixed(1)}°C{isHot ? " ⚠" : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TempTrendChart({ data, range }: TempTrendChartProps) {
  // Hitung rata-rata global untuk referensi line (mean + 2.2°C)
  let globalMean = 32; // fallback
  if (data.length > 0) {
    const allTemps = data.flatMap((d) => SENSOR_KEYS.map((k) => d[k]));
    globalMean = allTemps.reduce((s, v) => s + v, 0) / allTemps.length;
  }
  const refLine = parseFloat((globalMean + 2.2).toFixed(1));

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--card-border)"
            opacity={0.6}
          />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(v) => formatTick(v, range)}
            tick={{ fontSize: 11, fill: "var(--muted)" }}
            tickLine={false}
            axisLine={{ stroke: "var(--card-border)" }}
            minTickGap={32}
          />
          <YAxis
            domain={[28, 38]}
            tick={{ fontSize: 11, fill: "var(--muted)" }}
            tickLine={false}
            axisLine={false}
            width={36}
            unit="°"
          />
          {/* Garis threshold: mean + 2.2°C (dinamis, bukan statis 35°C) */}
          <ReferenceLine
            y={refLine}
            stroke="#dc2626"
            strokeDasharray="4 4"
            strokeOpacity={0.7}
            label={{
              value: `Threshold hotspot: ~${refLine}°C (mean+2.2°C)`,
              position: "insideTopRight",
              fontSize: 10,
              fill: "#dc2626",
            }}
          />
          <Tooltip content={<CustomTooltip range={range} />} />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
            iconType="circle"
            iconSize={8}
            formatter={(value: string) => (
              <span style={{ color: "var(--foreground)" }}>
                {SENSOR_LABELS[value as SensorKey]}
              </span>
            )}
          />
          {SENSOR_KEYS.map((key) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={SENSOR_COLORS[key]}
              strokeWidth={1.75}
              dot={false}
              activeDot={{ r: 3.5 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
