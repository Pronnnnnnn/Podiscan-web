// app/history/page.tsx
// Halaman riwayat anomali — data dari Firebase Realtime Database
// Menampilkan: waktu, sensor hotspot, suhu, mean, delta, status buzzer & notifikasi

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  usePodiscanHistory,
  SENSOR_LABELS,
  type TimeRange,
} from "@/hooks/usePodiscanHistory";
import TempTrendChart from "@/components/TempTrendChart";
import StatCard from "@/components/StatCard";
import TimeRangeFilter from "@/components/TimeRangeFilter";
import type { AnomalyEvent, SensorKey } from "@/lib/types";
import { SENSOR_KEYS } from "@/lib/types";

const PAGE_SIZE = 8;

function formatDateTime(ts: number) {
  return new Date(ts * 1000).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function StatusBadge({ status }: { status: "normal" | "anomali" }) {
  if (status === "anomali") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-red-50 text-red-600 border border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        Anomali
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-teal-50 text-teal-600 border border-teal-200 dark:bg-teal-950/30 dark:text-teal-400 dark:border-teal-800">
      <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
      Normal
    </span>
  );
}

function BoolBadge({ value, trueLabel = "Ya", falseLabel = "Tidak" }: {
  value?: boolean;
  trueLabel?: string;
  falseLabel?: string;
}) {
  return value ? (
    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
      ✓ {trueLabel}
    </span>
  ) : (
    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
      — {falseLabel}
    </span>
  );
}

export default function HistoryPage() {
  const [range, setRange] = useState<TimeRange>("7d");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [page, setPage] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState<AnomalyEvent | null>(null);

  const customStartTs = customStart
    ? Math.floor(new Date(customStart).getTime() / 1000)
    : undefined;
  const customEndTs = customEnd
    ? Math.floor(new Date(customEnd).getTime() / 1000) + 86399
    : undefined;

  const { events, stats, chartData, loading, error } = usePodiscanHistory(
    range,
    customStartTs,
    customEndTs
  );

  const totalPages = Math.max(1, Math.ceil(events.length / PAGE_SIZE));
  const pagedEvents = useMemo(
    () => events.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [events, page]
  );

  const handleRangeChange = (r: TimeRange) => {
    setRange(r);
    setPage(1);
  };

  const handleCustomChange = (start: string, end: string) => {
    setCustomStart(start);
    setCustomEnd(end);
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Top accent bar */}
      <div className="h-[3px] bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500" />

      {/* Header */}
      <header className="bg-[var(--card-bg)] border-b border-[var(--card-border)] sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-10 xl:px-16 py-3 lg:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link href="/" className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight">
              Podi<span className="text-teal-600 dark:text-teal-400">Scan</span>
            </Link>
            <span className="hidden xs:inline text-[11px] sm:text-xs text-[var(--muted)] border-l border-[var(--card-border)] pl-3">
              Riwayat Anomali
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5">
              <div className="status-pulse w-2 h-2 rounded-full bg-teal-500" />
              <span className="text-[10px] sm:text-xs lg:text-sm text-[var(--muted)] hidden sm:inline">
                Terhubung
              </span>
            </div>
            <Link
              href="/"
              className="text-[11px] sm:text-xs lg:text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline"
            >
              ← Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="px-4 sm:px-6 lg:px-10 xl:px-16 py-4 sm:py-6 lg:py-8 flex flex-col gap-6 lg:gap-8">

        {/* Title + filter */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--foreground)]">
              Riwayat Anomali Termal
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
              Hotspot pra-ulkus terdeteksi · Threshold: ΔT ≥ 2,2°C dari mean
            </p>
          </div>
          <TimeRangeFilter
            value={range}
            onChange={handleRangeChange}
            customStart={customStart}
            customEnd={customEnd}
            onCustomChange={handleCustomChange}
          />
        </div>

        {/* Error state */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:border-red-800 dark:text-red-400">
            Gagal memuat data Firebase: {error}
          </div>
        )}

        {/* Summary stats */}
        <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4">
          <StatCard
            tone="red"
            label="Total Kejadian Anomali"
            value={loading ? "—" : stats.totalAnomali.toLocaleString("id-ID")}
            sublabel="hotspot terdeteksi pada rentang ini"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <StatCard
            tone="amber"
            label="Delta Max Tertinggi"
            value={loading ? "—" : `+${stats.deltaMax.toFixed(2)}°C`}
            sublabel="asimetri termal terbesar"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
          <StatCard
            tone="teal"
            label="Sensor Paling Sering"
            value={
              loading
                ? "—"
                : stats.sensorPalingHotspot
                ? SENSOR_LABELS[stats.sensorPalingHotspot]
                : "—"
            }
            sublabel="lokasi hotspot terbanyak"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path d="M3 12h4l3 8 4-16 3 8h4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          />
        </div>

        {/* Trend chart */}
        <section className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm sm:text-base font-semibold text-[var(--foreground)]">
              Tren Suhu Enam Titik Sensor
            </h2>
          </div>
          <p className="text-[11px] sm:text-xs text-[var(--muted)] mb-2">
            Garis putus-putus merah: threshold hotspot dinamis (mean + 2,2°C) · Bukan ambang statis 35°C
          </p>
          {loading ? (
            <div className="h-[340px] flex items-center justify-center">
              <div className="flex items-center gap-1.5">
                <div className="loading-dot w-2 h-2 rounded-full bg-teal-500" />
                <div className="loading-dot w-2 h-2 rounded-full bg-teal-500" />
                <div className="loading-dot w-2 h-2 rounded-full bg-teal-500" />
              </div>
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-[340px] flex items-center justify-center text-sm text-[var(--muted)]">
              Tidak ada data anomali pada rentang waktu ini.
            </div>
          ) : (
            <TempTrendChart data={chartData} range={range} />
          )}
        </section>

        {/* Tabel riwayat anomali */}
        <section className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-6 pb-3 sm:pb-4">
            <h2 className="text-sm sm:text-base font-semibold text-[var(--foreground)]">
              Tabel Riwayat Anomali
            </h2>
            <p className="text-[11px] sm:text-xs text-[var(--muted)] mt-1">
              {events.length.toLocaleString("id-ID")} kejadian pada rentang waktu terpilih
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-[var(--card-border)] bg-[var(--background)]">
                  {[
                    "Waktu Kejadian",
                    "Sensor Hotspot",
                    "Suhu Sensor",
                    "Mean (°C)",
                    "ΔT dari Mean",
                    "Status",
                    "Buzzer",
                    "Notifikasi",
                    "Aksi",
                  ].map((col) => (
                    <th
                      key={col}
                      className="text-left font-medium text-[11px] sm:text-xs text-[var(--muted)] uppercase tracking-wide px-4 sm:px-5 py-3 whitespace-nowrap"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="text-center py-10 text-sm text-[var(--muted)]">
                      Memuat data dari Firebase...
                    </td>
                  </tr>
                ) : pagedEvents.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-10 text-sm text-[var(--muted)]">
                      Tidak ada kejadian anomali pada rentang ini.
                    </td>
                  </tr>
                ) : (
                  pagedEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-[var(--card-border)] last:border-b-0 hover:bg-[var(--background)] transition-colors"
                    >
                      <td className="px-4 sm:px-5 py-3 font-mono text-xs sm:text-sm text-[var(--foreground)] whitespace-nowrap">
                        {formatDateTime(event.timestamp)}
                      </td>
                      <td className="px-4 py-3 font-medium text-red-600 dark:text-red-400 whitespace-nowrap">
                        {SENSOR_LABELS[event.hotspot_sensor]}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-red-500 whitespace-nowrap">
                        {event.suhu[event.hotspot_sensor].toFixed(1)}°C
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--foreground)] whitespace-nowrap">
                        {event.mean_temperature.toFixed(2)}°C
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-block font-mono font-semibold text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                          +{event.delta_temperature.toFixed(2)}°C
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={event.status} />
                      </td>
                      <td className="px-4 py-3">
                        <BoolBadge value={event.buzzer_aktif} trueLabel="Aktif" falseLabel="Tidak" />
                      </td>
                      <td className="px-4 py-3">
                        <BoolBadge value={event.notifikasi_terkirim} trueLabel="Terkirim" falseLabel="Tidak" />
                      </td>
                      <td className="px-4 sm:px-5 py-3">
                        <button
                          onClick={() => setSelectedEvent(event)}
                          className="text-teal-600 dark:text-teal-400 text-xs sm:text-sm font-medium hover:underline whitespace-nowrap"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && events.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-t border-[var(--card-border)]">
              <p className="text-[11px] sm:text-xs text-[var(--muted)]">
                Halaman {page} dari {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-[var(--card-border)] text-[var(--foreground)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--background)] transition-colors"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-[var(--card-border)] text-[var(--foreground)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--background)] transition-colors"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-2 pt-4 border-t border-[var(--card-border)]">
          <p className="text-[10px] sm:text-xs text-center text-[var(--muted)]">
            PodiScan · Riwayat anomali termal · Armstrong &amp; Lavery (Diabetes Care, 2007) · Burokiene et al. (2025)
          </p>
        </footer>
      </div>

      {/* Detail Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl shadow-xl max-w-md w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-[var(--foreground)]">Detail Anomali</h3>
                <p className="text-xs text-[var(--muted)] font-mono mt-0.5">
                  {formatDateTime(selectedEvent.timestamp)}
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                  <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Info anomali */}
            <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900 px-4 py-3 mb-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Sensor hotspot</span>
                <span className="font-semibold text-red-600 dark:text-red-400">
                  {SENSOR_LABELS[selectedEvent.hotspot_sensor]}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Mean foot temp</span>
                <span className="font-mono text-[var(--foreground)]">
                  {selectedEvent.mean_temperature.toFixed(2)}°C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Delta terhadap mean</span>
                <span className="font-mono font-bold text-red-600 dark:text-red-400">
                  +{selectedEvent.delta_temperature.toFixed(2)}°C
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--muted)]">Buzzer</span>
                <BoolBadge value={selectedEvent.buzzer_aktif} trueLabel="Aktif" falseLabel="Tidak" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--muted)]">Notifikasi</span>
                <BoolBadge value={selectedEvent.notifikasi_terkirim} trueLabel="Terkirim" falseLabel="Tidak" />
              </div>
            </div>

            {/* Grid suhu semua sensor */}
            <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
              Suhu semua sensor saat kejadian
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SENSOR_KEYS.map((key) => {
                const val = selectedEvent.suhu[key];
                const delta = val - selectedEvent.mean_temperature;
                const isHot = delta > 2.2;
                return (
                  <div
                    key={key}
                    className={`rounded-xl p-3 border ${
                      isHot
                        ? "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
                        : "bg-[var(--background)] border-[var(--card-border)]"
                    }`}
                  >
                    <p className="text-[10px] text-[var(--muted)] uppercase tracking-wide mb-1">
                      {SENSOR_LABELS[key]}
                    </p>
                    <p className={`text-base font-semibold ${isHot ? "text-red-600 dark:text-red-400" : "text-[var(--foreground)]"}`}>
                      {val.toFixed(1)}°C
                    </p>
                    <p className={`text-[10px] font-mono mt-0.5 ${isHot ? "text-red-400" : "text-[var(--muted)]"}`}>
                      {delta >= 0 ? "+" : ""}{delta.toFixed(2)}Δ
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
