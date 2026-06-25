// app/page.tsx
// Dashboard utama — monitoring suhu kaki diabetik realtime
// Deteksi hotspot via Relative Thermal Asymmetry (ΔT ≥ 2.2°C dari mean)

"use client";

import Link from "next/link";
import { usePodiscan } from "@/hooks/usePodiscan";
import FootHeatmap from "@/components/FootHeatmap";
import TempCard from "@/components/TempCard";
import { SENSOR_LABELS, SENSOR_KEYS } from "@/lib/types";

export default function Home() {
  const { suhu, hotspot, status, lastUpdated, loading, error } = usePodiscan();

  const timestamp = lastUpdated
    ? new Date(lastUpdated * 1000).toLocaleTimeString("id-ID")
    : "--:--:--";

  const isAnomaly = hotspot?.isAnomaly ?? false;

  if (loading) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-1.5">
          <div className="loading-dot w-2 h-2 rounded-full bg-teal-500" />
          <div className="loading-dot w-2 h-2 rounded-full bg-teal-500" />
          <div className="loading-dot w-2 h-2 rounded-full bg-teal-500" />
        </div>
        <p className="text-sm text-gray-400 font-mono">Menghubungkan ke Firebase...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p className="text-red-500 font-medium">Gagal terhubung ke Firebase</p>
        <p className="text-sm text-gray-400 font-mono">{error}</p>
      </main>
    );
  }

  // Firebase terhubung tapi belum ada data dari ESP32
  if (!suhu) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-3">
        <div className="flex items-center gap-1.5">
          <div className="status-pulse w-2 h-2 rounded-full bg-teal-500" />
        </div>
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Menunggu data dari sensor ESP32...
        </p>
        <p className="text-xs text-gray-400 font-mono">
          Firebase terhubung · podiscan/suhu_realtime kosong
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Top accent bar */}
      <div className="h-[3px] bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500" />

      {/* Header */}
      <header className="bg-[var(--card-bg)] border-b border-[var(--card-border)] sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-10 xl:px-16 py-3 lg:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight">
              Podi<span className="text-teal-600 dark:text-teal-400">Scan</span>
            </span>
            <span className="hidden xs:inline text-[11px] sm:text-xs text-[var(--muted)] border-l border-[var(--card-border)] pl-3">
              Monitoring Kaki Diabetik
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Buzzer indicator */}
            {status?.buzzer && (
              <span className="hidden sm:inline text-[10px] font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400 animate-pulse">
                🔔 Buzzer
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <div
                className={`status-pulse w-2 h-2 rounded-full ${
                  isAnomaly ? "bg-red-500" : "bg-teal-500"
                }`}
              />
              <span className="text-[10px] sm:text-xs lg:text-sm text-[var(--muted)] hidden sm:inline">
                Terhubung
              </span>
            </div>
            <span className="text-[10px] sm:text-xs lg:text-sm font-mono text-[var(--muted)]">
              {timestamp}
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="px-4 sm:px-6 lg:px-10 xl:px-16 py-4 sm:py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">

          {/* Left column — Heatmap */}
          <div className="flex flex-col items-center gap-3 lg:gap-4 lg:w-[360px] shrink-0">
            <p className="text-[11px] sm:text-xs lg:text-sm text-[var(--muted)] self-start tracking-wide uppercase font-medium">
              Kaki kanan — peta suhu real-time
            </p>
            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4 sm:p-5 lg:p-6 flex justify-center w-full max-w-[260px] sm:max-w-none">
              <FootHeatmap suhu={suhu} hotspot={hotspot} />
            </div>

            {/* Legend — berdasarkan delta, bukan suhu absolut */}
            <div className="flex gap-3 sm:gap-4 flex-wrap justify-center lg:justify-start w-full">
              {[
                { color: "bg-blue-400",   label: "Di bawah mean" },
                { color: "bg-teal-500",   label: "Normal (±0–1°)" },
                { color: "bg-amber-500",  label: "Waspada (+1–2.2°)" },
                { color: "bg-red-500",    label: "Hotspot (>+2.2°)" },
              ].map((item) => (
                <span
                  key={item.label}
                  className="flex items-center gap-1.5 text-[10px] sm:text-[11px] lg:text-xs text-[var(--muted)]"
                >
                  <span className={`inline-block w-2.5 h-2.5 rounded-sm ${item.color}`} />
                  {item.label}
                </span>
              ))}
            </div>

            {/* Mean temperature info */}
            {hotspot && (
              <div className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl px-4 py-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Mean Foot Temp</span>
                  <span className="font-mono font-semibold text-[var(--foreground)]">
                    {hotspot.meanTemperature.toFixed(2)}°C
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Threshold hotspot</span>
                  <span className="font-mono font-semibold text-red-500">
                    ≥ {(hotspot.meanTemperature + 2.2).toFixed(2)}°C
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-4 sm:gap-5 lg:gap-6 flex-1 min-w-0">

            {/* Status banner */}
            <div
              className={`rounded-2xl border px-4 sm:px-5 lg:px-6 py-4 lg:py-5 transition-colors duration-300 ${
                isAnomaly
                  ? "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
                  : "bg-teal-50 border-teal-200 dark:bg-teal-950/30 dark:border-teal-800"
              }`}
            >
              <p
                className={`text-[10px] sm:text-[11px] lg:text-xs mb-1.5 uppercase tracking-wider font-medium ${
                  isAnomaly ? "text-red-400" : "text-teal-600 dark:text-teal-400"
                }`}
              >
                Status kondisi kaki
              </p>
              <p
                className={`text-lg sm:text-xl lg:text-2xl font-semibold ${
                  isAnomaly
                    ? "text-red-600 dark:text-red-400"
                    : "text-teal-700 dark:text-teal-300"
                }`}
              >
                {isAnomaly ? "⚠ Hotspot Pra-Ulkus Terdeteksi" : "✓ Normal"}
              </p>

              {/* Detail hotspot */}
              {isAnomaly && hotspot && hotspot.hotspotSensors.length > 0 && (
                <div className="mt-2 space-y-1">
                  {hotspot.hotspotSensors.map((h) => (
                    <p key={h.sensor} className="text-xs text-red-500 opacity-90">
                      {SENSOR_LABELS[h.sensor]} · {h.temperature.toFixed(1)}°C
                      <span className="ml-1 text-red-400">(Δ +{h.delta.toFixed(2)}°C dari mean)</span>
                    </p>
                  ))}
                </div>
              )}

              {!isAnomaly && hotspot && (
                <p className="text-xs text-teal-500 mt-1.5 opacity-80">
                  Semua sensor dalam rentang asimetri termal aman (&lt;2,2°C dari mean)
                </p>
              )}
            </div>

            {/* Temperature grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 lg:gap-4">
              {suhu &&
                SENSOR_KEYS.map((key) => {
                  const delta = hotspot?.sensorDeltas[key] ?? 0;
                  const isHotspot = (hotspot?.sensorDeltas[key] ?? 0) > 2.2;
                  return (
                    <TempCard
                      key={key}
                      label={SENSOR_LABELS[key]}
                      value={suhu[key]}
                      delta={delta}
                      isHotspot={isHotspot}
                    />
                  );
                })}
            </div>

            {/* Link ke history */}
            <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">Riwayat Pemantauan</p>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                  Lihat histori anomali dan tren suhu dari Firebase
                </p>
              </div>
              <Link
                href="/history"
                className="shrink-0 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium transition-colors"
              >
                Lihat →
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 sm:mt-12 pt-4 border-t border-[var(--card-border)]">
          <p className="text-[10px] sm:text-xs text-center text-[var(--muted)]">
            PodiScan · Monitoring suhu kaki diabetik · Deteksi hotspot pra-ulkus (Armstrong &amp; Lavery, 2007)
          </p>
        </footer>
      </div>
    </main>
  );
}
