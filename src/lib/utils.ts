import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "Never";
  return format(new Date(date), "MMM d, yyyy HH:mm");
}

export function formatRelativeTime(
  date: Date | string | null | undefined
): string {
  if (!date) return "Never";
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDuration(ms: number | null | undefined): string {
  if (!ms) return "—";
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const mins = Math.floor(ms / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  return `${mins}m ${secs}s`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getSourceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    postgres: "PostgreSQL",
    mysql: "MySQL",
    mongodb: "MongoDB",
    "rest-api": "REST API",
    s3: "Amazon S3",
    "google-sheets": "Google Sheets",
    airtable: "Airtable",
    notion: "Notion",
    csv: "CSV/JSON Upload",
  };
  return labels[type] || type;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    success: "text-green-400",
    failed: "text-red-400",
    running: "text-blue-400",
    queued: "text-yellow-400",
    cancelled: "text-gray-400",
    active: "text-green-400",
    draft: "text-gray-400",
    paused: "text-yellow-400",
    error: "text-red-400",
  };
  return colors[status] || "text-gray-400";
}
