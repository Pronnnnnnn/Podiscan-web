// lib/hotspot.ts
// Deteksi hotspot pra-ulkus berbasis Relative Thermal Asymmetry
//
// Dasar klinis:
//   - Armstrong & Lavery (Diabetes Care, 2007)
//   - Burokiene et al. (2025)
// Threshold: ΔT ≥ 2.2°C dari mean keenam sensor kaki
//
// TIDAK menggunakan threshold absolut (misal: suhu > 35°C).
// Metode ini mendeteksi inflamasi lokal relatif terhadap suhu baseline
// individu, yang lebih sensitif secara klinis.

import type { FootTemperatureReading, HotspotResult, SensorKey } from "./types";
import { SENSOR_KEYS } from "./types";

/** Threshold asimetri termal klinis: 2.2°C (= 4°F) dari mean */
export const HOTSPOT_THRESHOLD_CELSIUS = 2.2;

/**
 * Deteksi hotspot pra-ulkus menggunakan Relative Thermal Asymmetry.
 *
 * Algoritma:
 * 1. Hitung mean suhu keenam sensor
 * 2. Hitung delta tiap sensor terhadap mean
 * 3. Sensor dengan delta > 2.2°C = hotspot pra-ulkus
 * 4. Jika ada hotspot → status anomali
 */
export function detectHotspot(reading: FootTemperatureReading): HotspotResult {
  // Langkah 1: Mean Foot Temperature
  const values = SENSOR_KEYS.map((s) => reading[s]);
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / values.length;

  // Langkah 2 & 3: Delta per sensor dan identifikasi hotspot
  const sensorDeltas = {} as Record<SensorKey, number>;
  const hotspotSensors: HotspotResult["hotspotSensors"] = [];

  for (const sensor of SENSOR_KEYS) {
    const delta = reading[sensor] - mean;
    sensorDeltas[sensor] = parseFloat(delta.toFixed(2));

    if (delta > HOTSPOT_THRESHOLD_CELSIUS) {
      hotspotSensors.push({
        sensor,
        temperature: reading[sensor],
        delta: parseFloat(delta.toFixed(2)),
      });
    }
  }

  // Urutkan dari delta tertinggi
  hotspotSensors.sort((a, b) => b.delta - a.delta);

  return {
    isAnomaly: hotspotSensors.length > 0,
    meanTemperature: parseFloat(mean.toFixed(2)),
    hotspotSensors,
    sensorDeltas,
  };
}
