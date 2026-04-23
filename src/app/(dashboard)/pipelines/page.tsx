"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import {
  Plus,
  GitBranch,
  Play,
  Pause,
  Trash2,
  Edit,
  Clock,
} from "lucide-react";
import { RunStatusBadge } from "@/components/monitor/RunStatusBadge";
import { formatRelativeTime, getSourceTypeLabel } from "@/lib/utils";
import type { Pipeline } from "@/types/pipeline";

interface PipelinesResponse {
  pipelines: (Pipeline & { runs: { id: string; status: string; startedAt: string }[] })[];
}

const sourceIcons: Record<string, string> = {
  postgres: "🐘",
  mysql: "🐬",
  mongodb: "🍃",
  "rest-api": "🌐",
  s3: "☁️",
  "google-sheets": "📊",
  airtable: "🗃️",
  notion: "📝",
};

export default function PipelinesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery<PipelinesResponse>({
    queryKey: ["pipelines"],
    queryFn: () => fetch("/api/pipelines").then((r) => r.json()),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/pipelines/${id}`, { method: "DELETE" }).then((r) => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pipelines"] });
      toast.success("Pipeline deleted");
    },
  });

  const runMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/pipelines/${id}/run`, { method: "POST" }).then((r) => r.json()),
    onSuccess: (data) => {
      toast.success(`Run started (ID: ${data.runId})`);
      qc.invalidateQueries({ queryKey: ["pipelines"] });
    },
    onError: () => toast.error("Failed to start run"),
  });

  const pipelines = data?.pipelines || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#f4f4f5]">Pipelines</h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            {pipelines.length} pipeline{pipelines.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/pipelines/new"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Pipeline
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#1a1a1e] border border-[#2e2e38] rounded-xl p-5 h-44 animate-pulse"
            />
          ))}
        </div>
      ) : pipelines.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#1a1a1e] border border-[#2e2e38] flex items-center justify-center mb-4">
            <GitBranch className="w-8 h-8 text-[#a1a1aa]" />
          </div>
          <h3 className="text-[#f4f4f5] font-semibold mb-2">
            No pipelines yet
          </h3>
          <p className="text-[#a1a1aa] text-sm mb-6 max-w-sm">
            Create your first ingestion pipeline to start connecting data
            sources to OpenMetadata.
          </p>
          <Link
            href="/pipelines/new"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Pipeline
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pipelines.map((pipeline) => {
            const lastRun = pipeline.runs?.[0];
            return (
              <div
                key={pipeline.id}
                className="bg-[#1a1a1e] border border-[#2e2e38] hover:border-[#3a3a45] rounded-xl p-5 group transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#2e2e38] flex items-center justify-center text-lg flex-shrink-0">
                      {sourceIcons[pipeline.sourceType] || "📦"}
                    </div>
                    <div>
                      <Link
                        href={`/pipelines/${pipeline.id}`}
                        className="text-sm font-semibold text-[#f4f4f5] hover:text-indigo-400 transition-colors line-clamp-1"
                      >
                        {pipeline.name}
                      </Link>
                      <div className="text-xs text-[#a1a1aa] mt-0.5">
                        {getSourceTypeLabel(pipeline.sourceType)} → {pipeline.omEntityType}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      pipeline.status === "active"
                        ? "bg-green-500/10 text-green-400"
                        : pipeline.status === "error"
                        ? "bg-red-500/10 text-red-400"
                        : "bg-gray-500/10 text-gray-400"
                    }`}
                  >
                    {pipeline.status}
                  </span>
                </div>

                {/* Last run */}
                <div className="flex items-center gap-2 mb-4">
                  {lastRun ? (
                    <>
                      <RunStatusBadge status={lastRun.status} />
                      <span className="text-xs text-[#a1a1aa] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatRelativeTime(lastRun.startedAt)}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-[#a1a1aa]">Never run</span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-[#2e2e38]">
                  <Link
                    href={`/builder/${pipeline.id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-[#2e2e38] rounded-lg transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    onClick={() => runMutation.mutate(pipeline.id)}
                    disabled={runMutation.isPending}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-400 hover:text-white hover:bg-indigo-600 rounded-lg transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Run Now
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${pipeline.name}"?`))
                        deleteMutation.mutate(pipeline.id);
                    }}
                    className="p-1.5 text-[#a1a1aa] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
