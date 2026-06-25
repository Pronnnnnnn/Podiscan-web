// components/FootHeatmap.tsx
// Visualisasi canvas-based distribusi suhu kaki
// Warna titik sensor berdasarkan delta terhadap mean (bukan suhu absolut)

"use client";

import { useEffect, useRef } from "react";
import type { FootTemperatureReading, HotspotResult, SensorKey } from "@/lib/types";

type Props = {
  suhu: FootTemperatureReading | null;
  hotspot: HotspotResult | null;
};

const SENSOR_POINTS: Array<{ key: SensorKey; x: number; y: number }> = [
  { key: "jempol",       x: 65,  y: 88  },
  { key: "metatarsal_1", x: 72,  y: 116 },
  { key: "metatarsal_2", x: 93,  y: 122 },
  { key: "metatarsal_3", x: 111, y: 127 },
  { key: "metatarsal_4", x: 127, y: 132 },
  { key: "tumit",        x: 100, y: 295 },
];

/**
 * Warna sensor berdasarkan delta terhadap mean (bukan suhu absolut):
 *   > 2.2°C  → merah    (hotspot pra-ulkus)
 *   > 1.0°C  → oranye   (waspada)
 *   > 0°C    → kuning   (sedikit di atas mean)
 *   ≤ 0°C    → teal     (di bawah atau sama dengan mean)
 */
function getDotColorByDelta(delta: number): string {
  if (delta > 2.2) return "#E24B4A"; // red
  if (delta > 1.0) return "#EF9F27"; // orange
  if (delta > 0)   return "#c4a800"; // yellow-dark (readable)
  return "#1D9E75";                   // teal
}

/**
 * Warna latar heatmap tiap pixel (berdasarkan interpolasi suhu)
 * Tetap berbasis suhu absolut agar gradien visual tetap informatif
 */
function getHeatColor(temp: number): string {
  if (temp > 35)   return "#E24B4A";
  if (temp > 33)   return "#EF9F27";
  if (temp > 31.5) return "#1D9E75";
  return "#378ADD";
}

function getTempAt(
  px: number,
  py: number,
  points: { x: number; y: number; temp: number }[]
): number {
  let wSum = 0;
  let wTotal = 0;
  for (const p of points) {
    const dist = Math.sqrt((px - p.x) ** 2 + (py - p.y) ** 2);
    const w = dist < 1 ? 1e6 : 1 / dist ** 2;
    wSum += w * p.temp;
    wTotal += w;
  }
  return wSum / wTotal;
}

function hexToRgb(hex: string) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

export default function FootHeatmap({ suhu, hotspot }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !suhu) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const points = SENSOR_POINTS.map((p) => ({
      x: p.x,
      y: p.y,
      temp: suhu[p.key],
    }));

    const { width, height } = canvas;
    const imageData = ctx.createImageData(width, height);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const temp = getTempAt(x, y, points);
        const color = hexToRgb(getHeatColor(temp));
        const idx = (y * width + x) * 4;
        imageData.data[idx]     = color.r;
        imageData.data[idx + 1] = color.g;
        imageData.data[idx + 2] = color.b;
        imageData.data[idx + 3] = 180;
      }
    }
    ctx.putImageData(imageData, 0, 0);

    // Gambar titik sensor dengan warna berdasarkan delta vs mean
    for (const p of SENSOR_POINTS) {
      const temp = suhu[p.key];
      const delta = hotspot?.sensorDeltas[p.key] ?? 0;
      const dotColor = getDotColorByDelta(delta);
      const isHot = (hotspot?.sensorDeltas[p.key] ?? 0) > 2.2;

      // Ring luar (pulse effect untuk hotspot)
      if (isHot) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(226, 75, 74, 0.2)";
        ctx.fill();
      }

      // Titik utama
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      // Titik tengah putih
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = "white";
      ctx.fill();

      // Label suhu
      ctx.font = "bold 9px monospace";
      ctx.fillStyle = "#1a1a1a";
      ctx.fillText(`${temp.toFixed(1)}°`, p.x + 12, p.y + 4);

      // Delta label untuk hotspot
      if (isHot) {
        ctx.font = "8px monospace";
        ctx.fillStyle = "#E24B4A";
        ctx.fillText(`+${delta.toFixed(1)}Δ`, p.x + 12, p.y + 14);
      }
    }
  }, [suhu, hotspot]);

  return (
    <div className="heatmap-container mx-auto sm:mx-0">
      <svg viewBox="0 0 200 340" className="absolute inset-0 w-full h-full">
        <ellipse cx="100" cy="200" rx="68" ry="120" fill="#f5f4f0" stroke="#ddd" strokeWidth="1.5" />
        <ellipse cx="65"  cy="72"  rx="22" ry="26"  fill="#f5f4f0" stroke="#ddd" strokeWidth="1.5" />
        <circle  cx="88"  cy="70"  r="12"            fill="#f5f4f0" stroke="#ddd" strokeWidth="1.5" />
        <circle  cx="108" cy="68"  r="11"            fill="#f5f4f0" stroke="#ddd" strokeWidth="1.5" />
        <circle  cx="126" cy="72"  r="10"            fill="#f5f4f0" stroke="#ddd" strokeWidth="1.5" />
        <circle  cx="140" cy="79"  r="9"             fill="#f5f4f0" stroke="#ddd" strokeWidth="1.5" />
      </svg>
      <canvas
        ref={canvasRef}
        width={200}
        height={340}
        className="absolute inset-0 w-full h-full mix-blend-multiply"
      />
    </div>
  );
}
