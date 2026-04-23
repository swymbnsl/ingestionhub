"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { RunStatusBadge } from "@/components/monitor/RunStatusBadge";
import {
  formatRelativeTime,
  formatDuration,
  getSourceTypeLabel,
} from "@/lib/utils";
import { Activity, ChevronDown, ChevronRight } from "lucide-react";
import type { Pipeline, PipelineRun } from "@/types/pipeline";

export default function MonitorPage() {
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading } = useQuery<{
    pipelines: (Pipeline & { runs: PipelineRun[] })[];
  }>({
    queryKey: ["pipelines"],
    queryFn: () => fetch("/api/pipelines").then((r) => r.json()),
    refetchInterval: 5000,
  });

  const pipelines = data?.pipelines || [];
  const allRuns = pipelines
    .flatMap((p) =>
      (p.runs || []).map((r) => ({ ...r, pipelineName: p.name, sourceType: p.sourceType }))
    )
    .sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );

  const filtered =
    statusFilter === "all"
      ? allRuns
      : allRuns.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#f4f4f5]">Monitor</h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            Real-time pipeline run history
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-green-400 animate-pulse" />
          <span className="text-xs text-[#a1a1aa]">Auto-refreshing</span>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        {["all", "running", "success", "failed", "queued"].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === status
                ? "bg-indigo-600 text-white"
                : "bg-[#1a1a1e] text-[#a1a1aa] hover:text-[#f4f4f5] border border-[#2e2e38]"
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
        <span className="text-xs text-[#a1a1aa] ml-auto">
          {filtered.length} runs
        </span>
      </div>

      {/* Runs table */}
      <div className="bg-[#1a1a1e] border border-[#2e2e38] rounded-xl overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-[#0f0f10] border-b border-[#2e2e38] text-[10px] font-semibold text-[#6b6b7b] uppercase tracking-wider">
          <div>Pipeline</div>
          <div>Status</div>
          <div>Triggered</div>
          <div>Duration</div>
          <div>Rows</div>
          <div></div>
        </div>

        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-12 px-5 border-b border-[#2e2e38] flex items-center"
            >
              <div className="h-4 w-full bg-[#2e2e38] rounded animate-pulse" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-[#a1a1aa] text-sm">
            No runs found
          </div>
        ) : (
          filtered.map((run) => (
            <div key={run.id} className="border-b border-[#2e2e38] last:border-0">
              <div
                className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3.5 items-center hover:bg-[#0f0f10] cursor-pointer transition-colors group"
                onClick={() =>
                  setExpandedRunId(expandedRunId === run.id ? null : run.id)
                }
              >
                <div>
                  <div className="text-sm font-medium text-[#f4f4f5]">
                    {(run as { pipelineName?: string }).pipelineName}
                  </div>
                  <div className="text-xs text-[#a1a1aa]">
                    {getSourceTypeLabel((run as { sourceType?: string }).sourceType || "")}
                  </div>
                </div>
                <div>
                  <RunStatusBadge status={run.status} size="md" />
                </div>
                <div className="text-xs text-[#a1a1aa]">
                  {run.triggeredBy}
                  <div>{formatRelativeTime(run.startedAt)}</div>
                </div>
                <div className="text-xs text-[#f4f4f5]">
                  {formatDuration(run.durationMs)}
                </div>
                <div className="text-xs text-[#f4f4f5]">
                  {run.rowsIngested?.toLocaleString() ?? "—"}
                </div>
                <div>
                  {expandedRunId === run.id ? (
                    <ChevronDown className="w-4 h-4 text-[#a1a1aa]" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#a1a1aa]" />
                  )}
                </div>
              </div>

              {expandedRunId === run.id && (
                <RunDetail runId={run.id} errorMessage={run.errorMessage} />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function RunDetail({
  runId,
  errorMessage,
}: {
  runId: string;
  errorMessage?: string | null;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["run-logs", runId],
    queryFn: () =>
      fetch(`/api/runs/${runId}/logs`).then((r) => r.json()),
    refetchInterval: (d) =>
      d?.state?.data?.status === "running" ? 2000 : false,
  });

  return (
    <div className="px-5 pb-4 bg-[#0f0f10]">
      {errorMessage && (
        <div className="mb-3 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400">
          {errorMessage}
        </div>
      )}
      <div className="bg-[#1a1a1e] border border-[#2e2e38] rounded-lg p-3 max-h-48 overflow-y-auto log-viewer">
        {isLoading ? (
          <div className="text-[#a1a1aa] text-xs">Loading logs...</div>
        ) : (
          <pre className="text-xs text-[#a1a1aa] whitespace-pre-wrap">
            {data?.logs || "No logs available"}
          </pre>
        )}
      </div>
    </div>
  );
}
