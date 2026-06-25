// lib/types.ts
// PoDiScan — Diabetic Foot Thermal Monitoring
// Tipe data untuk semua fitur monitoring suhu kaki

export type SensorKey =
  | "jempol"
  | "metatarsal_1"
  | "metatarsal_2"
  | "metatarsal_3"
  | "metatarsal_4"
  | "tumit";

export const SENSOR_LABELS: Record<SensorKey, string> = {
  jempol: "Jempol",
  metatarsal_1: "Metatarsal 1",
  metatarsal_2: "Metatarsal 2",
  metatarsal_3: "Metatarsal 3",
  metatarsal_4: "Metatarsal 4",
  tumit: "Tumit",
};

export const SENSOR_COLORS: Record<SensorKey, string> = {
  jempol: "#0f6e56",
  metatarsal_1: "#dc2626",
  metatarsal_2: "#0ea5e9",
  metatarsal_3: "#f59e0b",
  metatarsal_4: "#8b5cf6",
  tumit: "#16a34a",
};

export const SENSOR_KEYS = Object.keys(SENSOR_LABELS) as SensorKey[];

export interface FootTemperatureReading {
  jempol: number;
  metatarsal_1: number;
  metatarsal_2: number;
  metatarsal_3: number;
  metatarsal_4: number;
  tumit: number;
}

/** Hasil deteksi hotspot berdasarkan asimetri termal relatif */
export interface HotspotResult {
  isAnomaly: boolean;
  meanTemperature: number;
  hotspotSensors: Array<{
    sensor: SensorKey;
    temperature: number;
    delta: number;
  }>;
  /** Delta tiap sensor terhadap mean (positif = lebih panas dari mean) */
  sensorDeltas: Record<SensorKey, number>;
}

/** Status realtime dari Firebase: podiscan/status */
export interface RealtimeStatus {
  kondisi: "normal" | "anomali";
  buzzer: boolean;
  hotspot_sensor: SensorKey | null;
  mean_temperature: number;
  delta_max: number;
  last_updated: number;
}

/** Record anomali tersimpan di Firebase: podiscan/history/anomaly_events/{pushId} */
export interface AnomalyEvent {
  id: string;
  timestamp: number;
  mean_temperature: number;
  status: "anomali" | "normal";
  hotspot_sensor: SensorKey;
  delta_temperature: number;
  buzzer_aktif?: boolean;
  notifikasi_terkirim?: boolean;
  suhu: FootTemperatureReading;
}

/** Data point untuk chart tren suhu */
export interface ChartDataPoint extends FootTemperatureReading {
  timestamp: number;
}

export type TimeRange = "today" | "7d" | "30d" | "custom";
