"use client";

import { useState } from "react";
import type { TimeRange } from "@/hooks/usePodiscanHistory";

interface TimeRangeFilterProps {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
  customStart: string;
  customEnd: string;
  onCustomChange: (start: string, end: string) => void;
}

const OPTIONS: { value: TimeRange; label: string }[] = [
  { value: "today", label: "Hari Ini" },
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "custom", label: "Custom" },
];

export default function TimeRangeFilter({
  value,
  onChange,
  customStart,
  customEnd,
  onCustomChange,
}: TimeRangeFilterProps) {
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="relative">
      <div className="flex items-center gap-1.5 sm:gap-2 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-1 w-fit">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => {
              if (opt.value === "custom") {
                setShowCustom((s) => !s);
                onChange("custom");
              } else {
                setShowCustom(false);
                onChange(opt.value);
              }
            }}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              value === opt.value
                ? "bg-teal-600 text-white"
                : "text-[var(--muted)] hover:bg-[var(--background)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {showCustom && (
        <div className="absolute z-20 mt-2 left-0 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl shadow-lg p-4 flex flex-col gap-3 w-[260px]">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[var(--muted)] font-medium uppercase tracking-wide">
              Dari tanggal
            </label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => onCustomChange(e.target.value, customEnd)}
              className="border border-[var(--card-border)] rounded-lg px-2.5 py-1.5 text-sm bg-[var(--background)] text-[var(--foreground)]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[var(--muted)] font-medium uppercase tracking-wide">
              Sampai tanggal
            </label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => onCustomChange(customStart, e.target.value)}
              className="border border-[var(--card-border)] rounded-lg px-2.5 py-1.5 text-sm bg-[var(--background)] text-[var(--foreground)]"
            />
          </div>
          <button
            onClick={() => setShowCustom(false)}
            className="mt-1 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg py-1.5 transition-colors"
          >
            Terapkan
          </button>
        </div>
      )}
    </div>
  );
}
