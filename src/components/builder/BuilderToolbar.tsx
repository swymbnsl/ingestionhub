"use client";

import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Save, Play, Zap, ArrowLeft, Loader2 } from "lucide-react";
import { useBuilderStore } from "@/store/builderStore";
import { useMappingStore } from "@/store/mappingStore";

interface BuilderToolbarProps {
  pipelineId: string;
  pipelineName: string;
}

export function BuilderToolbar({ pipelineId, pipelineName }: BuilderToolbarProps) {
  const { nodes, edges, isDirty, markClean } = useBuilderStore();
  const { mappings } = useMappingStore();

  const saveFlowMutation = useMutation({
    mutationFn: () =>
      fetch(`/api/pipelines/${pipelineId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flowJson: { nodes, edges },
          fieldMappings: mappings,
          // Sync source config from source node
          sourceConfig: nodes
            .find((n) => n.data.type === "source")
            ?.data.config,
        }),
      }).then((r) => r.json()),
    onSuccess: () => {
      toast.success("Pipeline saved");
      markClean();
    },
    onError: () => toast.error("Failed to save"),
  });

  const deployMutation = useMutation({
    mutationFn: async () => {
      // First save the flow
      await fetch(`/api/pipelines/${pipelineId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flowJson: { nodes, edges },
          fieldMappings: mappings,
          status: "active",
          sourceConfig: nodes.find((n) => n.data.type === "source")
            ?.data.config,
        }),
      });
      // Then trigger a run
      return fetch(`/api/pipelines/${pipelineId}/run`, {
        method: "POST",
      }).then((r) => r.json());
    },
    onSuccess: (data) => {
      toast.success(`🚀 Pipeline deployed & run started (${data.runId})`);
      markClean();
    },
    onError: () => toast.error("Failed to deploy"),
  });

  const runNowMutation = useMutation({
    mutationFn: () =>
      fetch(`/api/pipelines/${pipelineId}/run`, { method: "POST" }).then((r) =>
        r.json()
      ),
    onSuccess: () => toast.success("Run started"),
    onError: () => toast.error("Failed to trigger run"),
  });

  return (
    <div className="h-14 bg-[#0f0f10] border-b border-[#2e2e38] flex items-center justify-between px-4 flex-shrink-0">
      {/* Left */}
      <div className="flex items-center gap-3">
        <Link
          href="/pipelines"
          className="p-1.5 hover:bg-[#1a1a1e] rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-[#a1a1aa]" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#f4f4f5]">
            {pipelineName}
          </span>
          {isDirty && (
            <span className="text-[10px] text-yellow-400 bg-yellow-500/10 px-1.5 py-0.5 rounded-full">
              unsaved
            </span>
          )}
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => saveFlowMutation.mutate()}
          disabled={saveFlowMutation.isPending || !isDirty}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-[#1a1a1e] rounded-lg transition-colors disabled:opacity-40"
        >
          {saveFlowMutation.isPending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          Save Draft
        </button>

        <button
          onClick={() => runNowMutation.mutate()}
          disabled={runNowMutation.isPending}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#a1a1aa] hover:text-[#f4f4f5] bg-[#1a1a1e] hover:bg-[#2e2e38] border border-[#2e2e38] rounded-lg transition-colors"
        >
          {runNowMutation.isPending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          Run Now
        </button>

        <button
          onClick={() => deployMutation.mutate()}
          disabled={deployMutation.isPending}
          className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors disabled:opacity-50"
        >
          {deployMutation.isPending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Zap className="w-3.5 h-3.5" />
          )}
          Deploy & Activate
        </button>
      </div>
    </div>
  );
}
