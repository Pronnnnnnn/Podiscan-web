// components/TempCard.tsx
// Kartu suhu per sensor — menampilkan suhu, delta vs mean, dan status hotspot
// Status anomali berdasarkan ΔT ≥ 2.2°C dari mean (bukan suhu > 35°C)

type Props = {
  label: string;
  value: number;
  delta?: number;       // delta terhadap mean foot temperature
  isHotspot?: boolean;  // true jika delta > 2.2°C
};

export default function TempCard({
  label,
  value,
  delta = 0,
  isHotspot = false,
}: Props) {
  return (
    <div
      className={`rounded-xl border px-3 py-3 sm:px-4 sm:py-3.5 lg:px-5 lg:py-4 transition-all duration-200 hover:shadow-sm ${
        isHotspot
          ? "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800"
          : "bg-white border-gray-100 dark:bg-gray-900 dark:border-gray-800"
      }`}
    >
      <p
        className={`text-[10px] sm:text-[11px] lg:text-xs mb-1 lg:mb-1.5 uppercase tracking-wider font-medium ${
          isHotspot ? "text-red-400" : "text-gray-400 dark:text-gray-500"
        }`}
      >
        {label}
      </p>
      <p
        className={`text-lg sm:text-xl lg:text-2xl font-semibold font-mono tabular-nums ${
          isHotspot ? "text-red-600 dark:text-red-400" : "text-gray-800 dark:text-gray-100"
        }`}
      >
        {value.toFixed(1)}°C
      </p>
      <div className="flex items-center justify-between mt-1">
        <p
          className={`text-[9px] sm:text-[10px] lg:text-[11px] font-medium ${
            isHotspot ? "text-red-500" : "text-teal-600 dark:text-teal-400"
          }`}
        >
          {isHotspot ? "⚠ HOTSPOT" : "✓ Normal"}
        </p>
        {/* Delta badge */}
        <span
          className={`text-[9px] sm:text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
            delta > 2.2
              ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
              : delta > 1.0
              ? "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
              : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
          }`}
        >
          {delta >= 0 ? "+" : ""}{delta.toFixed(1)}Δ
        </span>
      </div>
    </div>
  );
}
