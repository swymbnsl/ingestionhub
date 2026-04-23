"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Play,
  Edit,
  Clock,
  Loader2,
} from "lucide-react";
import { RunStatusBadge } from "@/components/monitor/RunStatusBadge";
import { formatDate, formatDuration, formatRelativeTime, getSourceTypeLabel } from "@/lib/utils";
import type { Pipeline, PipelineRun } from "@/types/pipeline";
import { useState } from "react";

export default function PipelineDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const qc = useQueryClient();
  const [expandedRun, setExpandedRun] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ pipeline: Pipeline & { runs: PipelineRun[] } }>({
    queryKey: ["pipeline", id],
    queryFn: () => fetch(`/api/pipelines/${id}`).then((r) => r.json()),
    refetchInterval: (d) =>
      d?.state?.data?.pipeline?.runs?.some((r: PipelineRun) => r.status === "running")
        ? 3000
        : false,
  });

  const runMutation = useMutation({
    mutationFn: () =>
      fetch(`/api/pipelines/${id}/run`, { method: "POST" }).then((r) => r.json()),
    onSuccess: (data) => {
      toast.success(`Run started`);
      qc.invalidateQueries({ queryKey: ["pipeline", id] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
      </div>
    );
  }

  const pipeline = data?.pipeline;
  if (!pipeline) {
    return <div className="text-[#a1a1aa]">Pipeline not found</div>;
  }

  const runs = pipeline.runs || [];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/pipelines"
            className="p-2 hover:bg-[#1a1a1e] rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#a1a1aa]" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#f4f4f5]">
              {pipeline.name}
            </h1>
            <p className="text-sm text-[#a1a1aa] mt-1">
              {getSourceTypeLabel(pipeline.sourceType)} → {pipeline.omEntityType}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/builder/${id}`}
            className="flex items-center gap-2 px-3 py-2 bg-[#1a1a1e] hover:bg-[#2e2e38] border border-[#2e2e38] rounded-lg text-sm font-medium text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit Builder
          </Link>
          <button
            onClick={() => runMutation.mutate()}
            disabled={runMutation.isPending}
            className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {runMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Run Now
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Status",
            value: pipeline.status,
            color:
              pipeline.status === "active"
                ? "text-green-400"
                : pipeline.status === "error"
                ? "text-red-400"
                : "text-gray-400",
          },
          {
            label: "Total Runs",
            value: runs.length,
            color: "text-[#f4f4f5]",
          },
          {
            label: "Success Rate",
            value:
              runs.length > 0
                ? `${Math.round(
                    (runs.filter((r) => r.status === "success").length /
                      runs.length) *
                      100
                  )}%`
                : "—",
            color: "text-emerald-400",
          },
          {
            label: "Last Run",
            value: pipeline.lastRunAt
              ? formatRelativeTime(pipeline.lastRunAt)
              : "Never",
            color: "text-[#a1a1aa]",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#1a1a1e] border border-[#2e2e38] rounded-xl px-5 py-4"
          >
            <div className="text-xs text-[#a1a1aa] mb-1">{stat.label}</div>
            <div className={`text-lg font-bold ${stat.color}`}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Run history */}
      <div className="bg-[#1a1a1e] border border-[#2e2e38] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#2e2e38] flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#a1a1aa]" />
          <h2 className="font-semibold text-[#f4f4f5] text-sm">Run History</h2>
        </div>
        <div>
          {runs.length === 0 ? (
            <div className="py-12 text-center text-[#a1a1aa] text-sm">
              No runs yet. Click &quot;Run Now&quot; to trigger your first ingestion.
            </div>
          ) : (
            runs.map((run) => (
              <div key={run.id} className="border-b border-[#2e2e38] last:border-0">
                <div
                  className="flex items-center gap-4 px-5 py-4 hover:bg-[#0f0f10] cursor-pointer transition-colors"
                  onClick={() =>
                    setExpandedRun(expandedRun === run.id ? null : run.id)
                  }
                >
                  <RunStatusBadge status={run.status} size="md" />
                  <div className="flex-1 text-sm text-[#a1a1aa]">
                    {formatDate(run.startedAt)}
                  </div>
                  <div className="text-xs text-[#a1a1aa]">
                    {run.triggeredBy}
                  </div>
                  <div className="text-xs text-[#f4f4f5] w-16 text-right">
                    {formatDuration(run.durationMs)}
                  </div>
                  <div className="text-xs text-[#a1a1aa] w-24 text-right">
                    {run.rowsIngested != null
                      ? `${run.rowsIngested} rows`
                      : "—"}
                  </div>
                </div>
                {expandedRun === run.id && run.errorMessage && (
                  <div className="px-5 pb-4">
                    <div className="px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400">
                      {run.errorMessage}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
