"use client";

import { useWeddingData } from "@/hooks/useWeddingData";
import { cn } from "@/lib/cn";

const statusConfig = {
  loading: { label: "Memuat...", color: "bg-stone-400" },
  synced: { label: "Tersinkron", color: "bg-emerald-500" },
  saving: { label: "Menyimpan...", color: "bg-amber-400 animate-pulse" },
  error: { label: "Error", color: "bg-rose-500" },
} as const;

export function SyncIndicator() {
  const { syncStatus, configured } = useWeddingData();

  if (!configured) return null;

  const config = statusConfig[syncStatus];

  return (
    <div
      className="hidden items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 sm:flex"
      title={config.label}
    >
      <span className={cn("h-2 w-2 rounded-full", config.color)} />
      <span className="text-xs text-stone-600">{config.label}</span>
    </div>
  );
}
