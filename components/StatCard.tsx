"use client";

import { ReactNode } from "react";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  sublabel?: string;
  tone?: "teal" | "red" | "amber";
}

const toneStyles: Record<NonNullable<StatCardProps["tone"]>, string> = {
  teal: "text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/30",
  red: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30",
  amber: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30",
};

export default function StatCard({ icon, label, value, sublabel, tone = "teal" }: StatCardProps) {
  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4 sm:p-5 flex items-center gap-3.5">
      <div className={`shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center ${toneStyles[tone]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] sm:text-xs text-[var(--muted)] uppercase tracking-wide font-medium truncate">
          {label}
        </p>
        <p className="text-xl sm:text-2xl font-semibold text-[var(--foreground)] leading-tight">
          {value}
        </p>
        {sublabel && <p className="text-[11px] text-[var(--muted)] mt-0.5">{sublabel}</p>}
      </div>
    </div>
  );
}
