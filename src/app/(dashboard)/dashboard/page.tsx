"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  GitBranch,
  Activity,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { RunStatusBadge } from "@/components/monitor/RunStatusBadge";
import { formatRelativeTime, formatDuration, getSourceTypeLabel } from "@/lib/utils";
import type { Pipeline, PipelineRun } from "@/types/pipeline";

interface DashboardData {
  pipelines: (Pipeline & { runs: PipelineRun[] })[];
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ["pipelines"],
    queryFn: () => fetch("/api/pipelines").then((r) => r.json()),
  });

  const pipelines = data?.pipelines || [];
  const allRuns = pipelines.flatMap((p) => p.runs || []);
  const recentRuns = allRuns
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    .slice(0, 10);

  const successRuns = allRuns.filter((r) => r.status === "success").length;
  const totalRuns = allRuns.length;
  const successRate = totalRuns > 0 ? Math.round((successRuns / totalRuns) * 100) : 0;

  const activePipelines = pipelines.filter((p) => p.status === "active").length;
  const rowsIngested = allRuns.reduce((sum, r) => sum + (r.rowsIngested || 0), 0);

  const stats = [
    {
      label: "Total Pipelines",
      value: pipelines.length,
      icon: GitBranch,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      label: "Active Pipelines",
      value: activePipelines,
      icon: Activity,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    {
      label: "Success Rate",
      value: `${successRate}%`,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Rows Ingested",
      value: rowsIngested.toLocaleString(),
      icon: TrendingUp,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#f4f4f5]">Dashboard</h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            Overview of your metadata ingestion pipelines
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

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-[#1a1a1e] border border-[#2e2e38] rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-[#f4f4f5]">
              {isLoading ? (
                <div className="h-7 w-16 bg-[#2e2e38] rounded animate-pulse" />
              ) : (
                stat.value
              )}
            </div>
            <div className="text-sm text-[#a1a1aa] mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Runs + Pipelines */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent runs */}
        <div className="lg:col-span-3 bg-[#1a1a1e] border border-[#2e2e38] rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2e2e38]">
            <h2 className="font-semibold text-[#f4f4f5] text-sm">Recent Runs</h2>
            <Link
              href="/monitor"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-[#2e2e38]">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="px-5 py-3 flex items-center gap-3">
                  <div className="h-4 w-24 bg-[#2e2e38] rounded animate-pulse" />
                  <div className="h-4 w-16 bg-[#2e2e38] rounded animate-pulse ml-auto" />
                </div>
              ))
            ) : recentRuns.length === 0 ? (
              <div className="px-5 py-10 text-center text-[#a1a1aa] text-sm">
                No runs yet — trigger your first pipeline
              </div>
            ) : (
              recentRuns.map((run) => {
                const pipeline = pipelines.find((p) =>
                  p.runs?.some((r) => r.id === run.id)
                );
                return (
                  <div
                    key={run.id}
                    className="px-5 py-3 flex items-center gap-3 hover:bg-[#0f0f10] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[#f4f4f5] truncate">
                        {pipeline?.name || "Unknown"}
                      </div>
                      <div className="text-xs text-[#a1a1aa]">
                        {getSourceTypeLabel(pipeline?.sourceType || "")} ·{" "}
                        {formatRelativeTime(run.startedAt)}
                      </div>
                    </div>
                    <RunStatusBadge status={run.status} />
                    <div className="text-xs text-[#a1a1aa] w-14 text-right">
                      {formatDuration(run.durationMs)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pipelines list */}
        <div className="lg:col-span-2 bg-[#1a1a1e] border border-[#2e2e38] rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2e2e38]">
            <h2 className="font-semibold text-[#f4f4f5] text-sm">Pipelines</h2>
            <Link
              href="/pipelines"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-[#2e2e38]">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-3">
                  <div className="h-4 w-32 bg-[#2e2e38] rounded animate-pulse mb-1" />
                  <div className="h-3 w-20 bg-[#2e2e38] rounded animate-pulse" />
                </div>
              ))
            ) : pipelines.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-[#a1a1aa] mb-3">No pipelines yet</p>
                <Link
                  href="/pipelines/new"
                  className="text-xs text-indigo-400 hover:text-indigo-300"
                >
                  Create your first pipeline
                </Link>
              </div>
            ) : (
              pipelines.slice(0, 6).map((p) => (
                <Link
                  key={p.id}
                  href={`/pipelines/${p.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-[#0f0f10] transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#2e2e38] flex items-center justify-center flex-shrink-0">
                    <GitBranch className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#f4f4f5] truncate group-hover:text-indigo-300">
                      {p.name}
                    </div>
                    <div className="text-xs text-[#a1a1aa]">
                      {getSourceTypeLabel(p.sourceType)}
                    </div>
                  </div>
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${
                      p.status === "active"
                        ? "bg-green-400"
                        : p.status === "error"
                        ? "bg-red-400"
                        : "bg-gray-500"
                    }`}
                  />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
