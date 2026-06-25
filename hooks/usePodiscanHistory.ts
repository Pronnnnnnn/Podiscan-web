// hooks/usePodiscanHistory.ts
// Fetch riwayat anomali dari Firebase Realtime Database
// podiscan/history/anomaly_events (ordered by timestamp)

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ref,
  query,
  orderByChild,
  startAt,
  endAt,
  onValue,
} from "firebase/database";
import { db } from "@/lib/firebase";
import type {
  AnomalyEvent,
  ChartDataPoint,
  FootTemperatureReading,
  SensorKey,
  TimeRange,
} from "@/lib/types";
import { SENSOR_KEYS } from "@/lib/types";

export type { TimeRange };

// Re-export untuk komponen yang masih import dari sini
export { SENSOR_LABELS, SENSOR_COLORS, SENSOR_KEYS } from "@/lib/types";

interface HistoryStats {
  totalAnomali: number;
  suhuRataRata: number;
  deltaMax: number;
  sensorPalingHotspot: SensorKey | null;
}

interface UsePodiscanHistoryReturn {
  events: AnomalyEvent[];
  stats: HistoryStats;
  chartData: ChartDataPoint[];
  loading: boolean;
  error: string | null;
}

function getTimeRange(range: TimeRange, customStart?: number, customEnd?: number) {
  const now = Math.floor(Date.now() / 1000);
  if (range === "today") {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return { start: Math.floor(d.getTime() / 1000), end: now };
  }
  if (range === "7d") return { start: now - 7 * 86400, end: now };
  if (range === "30d") return { start: now - 30 * 86400, end: now };
  return {
    start: customStart ?? now - 7 * 86400,
    end: customEnd ?? now,
  };
}

export function usePodiscanHistory(
  range: TimeRange,
  customStart?: number,
  customEnd?: number
): UsePodiscanHistoryReturn {
  const [allEvents, setAllEvents] = useState<AnomalyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);

    const historyRef = query(
      ref(db, "podiscan/history/anomaly_events"),
      orderByChild("timestamp")
    );

    const unsub = onValue(
      historyRef,
      (snapshot) => {
        const raw = snapshot.val();
        if (!raw) {
          setAllEvents([]);
          setLoading(false);
          return;
        }
        const parsed: AnomalyEvent[] = Object.entries(raw).map(
          ([id, val]) => ({ id, ...(val as Omit<AnomalyEvent, "id">) })
        );
        setAllEvents(parsed);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Filter berdasarkan range waktu yang dipilih
  const events = useMemo(() => {
    const { start, end } = getTimeRange(range, customStart, customEnd);
    return allEvents
      .filter((e) => e.timestamp >= start && e.timestamp <= end)
      .sort((a, b) => b.timestamp - a.timestamp); // terbaru duluan
  }, [allEvents, range, customStart, customEnd]);

  // Statistik ringkasan
  const stats = useMemo<HistoryStats>(() => {
    if (events.length === 0) {
      return {
        totalAnomali: 0,
        suhuRataRata: 0,
        deltaMax: 0,
        sensorPalingHotspot: null,
      };
    }
    const totalAnomali = events.length;
    const suhuRataRata =
      events.reduce((sum, e) => sum + e.mean_temperature, 0) / totalAnomali;
    const deltaMax = Math.max(...events.map((e) => e.delta_temperature));

    // Sensor yang paling sering jadi hotspot
    const freq: Partial<Record<SensorKey, number>> = {};
    for (const e of events) {
      freq[e.hotspot_sensor] = (freq[e.hotspot_sensor] ?? 0) + 1;
    }
    const sensorPalingHotspot =
      (Object.entries(freq).sort(([, a], [, b]) => b - a)[0]?.[0] as SensorKey) ??
      null;

    return {
      totalAnomali,
      suhuRataRata: parseFloat(suhuRataRata.toFixed(2)),
      deltaMax: parseFloat(deltaMax.toFixed(2)),
      sensorPalingHotspot,
    };
  }, [events]);

  // Data untuk chart tren (oldest → newest)
  const chartData = useMemo<ChartDataPoint[]>(() => {
    return [...events]
      .reverse()
      .map((e) => ({ timestamp: e.timestamp, ...e.suhu }));
  }, [events]);

  return { events, stats, chartData, loading, error };
}
