"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ReactFlowProvider } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PipelineCanvas } from "@/components/builder/PipelineCanvas";
import { BuilderToolbar } from "@/components/builder/BuilderToolbar";
import { NodePalette } from "@/components/builder/NodePalette";
import { ConfigDrawer } from "@/components/builder/ConfigDrawer";
import { FieldMapper } from "@/components/field-mapper/FieldMapper";
import { useBuilderStore } from "@/store/builderStore";
import { useMappingStore } from "@/store/mappingStore";
import { Loader2, Layers, Map } from "lucide-react";
import type { Pipeline } from "@/types/pipeline";
import type { Node, Edge } from "@xyflow/react";
import type { NodeData } from "@/types/builder";
import type { FieldMapping } from "@/types/pipeline";

export default function BuilderPage() {
  const params = useParams();
  const id = params.id as string;
  const [activeTab, setActiveTab] = useState<"canvas" | "mapper">("canvas");

  const { data, isLoading } = useQuery<{ pipeline: Pipeline }>({
    queryKey: ["pipeline", id],
    queryFn: () => fetch(`/api/pipelines/${id}`).then((r) => r.json()),
  });

  const { loadFlow, selectedNodeId } = useBuilderStore();
  const { setMappings } = useMappingStore();

  useEffect(() => {
    if (data?.pipeline) {
      const flow = data.pipeline.flowJson as { nodes?: unknown[]; edges?: Edge[] } | null;
      loadFlow((flow?.nodes || []) as Node<NodeData>[], flow?.edges || []);
      setMappings((data.pipeline.fieldMappings as FieldMapping[]) || []);
    }
  }, [data?.pipeline]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!data?.pipeline) {
    return (
      <div className="flex items-center justify-center h-full text-[#a1a1aa]">
        Pipeline not found
      </div>
    );
  }

  const pipeline = data.pipeline;

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] -m-6">
      {/* Toolbar */}
      <BuilderToolbar pipelineId={id} pipelineName={pipeline.name} />

      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 border-b border-[#2e2e38] bg-[#0f0f10]">
        <button
          onClick={() => setActiveTab("canvas")}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "canvas"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-[#a1a1aa] hover:text-[#f4f4f5]"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Pipeline Builder
        </button>
        <button
          onClick={() => setActiveTab("mapper")}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "mapper"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-[#a1a1aa] hover:text-[#f4f4f5]"
          }`}
        >
          <Map className="w-3.5 h-3.5" />
          Field Mapper
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 relative overflow-hidden">
        {activeTab === "canvas" && (
          <div className="flex h-full">
            <NodePalette />
            <div className="flex-1 relative">
              <ReactFlowProvider>
                <PipelineCanvas />
              </ReactFlowProvider>
              {selectedNodeId && <ConfigDrawer pipelineId={id} />}
            </div>
          </div>
        )}

        {activeTab === "mapper" && (
          <div className="flex-1 h-full bg-[#0f0f10]">
            <FieldMapper pipelineId={id} />
          </div>
        )}
      </div>
    </div>
  );
}
