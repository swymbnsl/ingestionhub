"use client";

import { cn } from "@/lib/utils";
import type { RunStatus } from "@/types/pipeline";

const statusConfig: Record<
  RunStatus,
  { label: string; color: string; dot: string }
> = {
  success: {
    label: "Success",
    color: "bg-green-500/10 text-green-400 border-green-500/20",
    dot: "bg-green-400",
  },
  failed: {
    label: "Failed",
    color: "bg-red-500/10 text-red-400 border-red-500/20",
    dot: "bg-red-400",
  },
  running: {
    label: "Running",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    dot: "bg-blue-400 animate-pulse",
  },
  queued: {
    label: "Queued",
    color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    dot: "bg-yellow-400",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    dot: "bg-gray-500",
  },
};

export function RunStatusBadge({
  status,
  size = "sm",
}: {
  status: string;
  size?: "sm" | "md";
}) {
  const cfg = statusConfig[status as RunStatus] || {
    label: status,
    color: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    dot: "bg-gray-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1",
        cfg.color
      )}
    >
      <span className={cn("rounded-full", size === "sm" ? "w-1 h-1" : "w-1.5 h-1.5", cfg.dot)} />
      {cfg.label}
    </span>
  );
}
