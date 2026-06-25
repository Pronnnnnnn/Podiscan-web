// hooks/usePodiscan.ts
"use client";

import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "@/lib/firebase";
import { detectHotspot } from "@/lib/hotspot";
import type {
  FootTemperatureReading,
  HotspotResult,
  RealtimeStatus,
} from "@/lib/types";

export interface PodiscanRealtimeData {
  suhu: FootTemperatureReading | null;
  status: RealtimeStatus | null;
  hotspot: HotspotResult | null;
  lastUpdated: number;
  loading: boolean;
  error: string | null;
}

export function usePodiscan(): PodiscanRealtimeData {
  const [data, setData] = useState<PodiscanRealtimeData>({
    suhu: null,
    status: null,
    hotspot: null,
    lastUpdated: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Subscribe suhu_realtime
    // FIX: loading selalu false setelah snapshot pertama diterima,
    // terlepas dari apakah data ada atau null (path kosong/belum ada di Firebase)
    const suhuRef = ref(db, "podiscan/suhu_realtime");
    const unsubSuhu = onValue(
      suhuRef,
      (snapshot) => {
        const suhu = snapshot.val() as FootTemperatureReading | null;
        const hotspot = suhu ? detectHotspot(suhu) : null;
        setData((prev) => ({
          ...prev,
          suhu,
          hotspot,
          loading: false,   // ← selalu false, meskipun suhu null
          error: null,
        }));
      },
      (err) => {
        setData((prev) => ({ ...prev, error: err.message, loading: false }));
      }
    );

    // Subscribe status
    const statusRef = ref(db, "podiscan/status");
    const unsubStatus = onValue(statusRef, (snapshot) => {
      const status = snapshot.val() as RealtimeStatus | null;
      setData((prev) => ({
        ...prev,
        status,
        lastUpdated: status?.last_updated ?? prev.lastUpdated,
      }));
    });

    return () => {
      unsubSuhu();
      unsubStatus();
    };
  }, []);

  return data;
}
