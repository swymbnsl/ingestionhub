"use client";

import { useBuilderStore } from "@/store/builderStore";
import { useMappingStore } from "@/store/mappingStore";
import { PostgresConfigForm } from "./config-forms/PostgresConfigForm";
import { RestApiConfigForm } from "./config-forms/RestApiConfigForm";
import { OpenMetadataConfigForm } from "./config-forms/OpenMetadataConfigForm";
import { X, Settings } from "lucide-react";
import type { SourceNodeData, DestinationNodeData } from "@/types/builder";

export function ConfigDrawer({ pipelineId }: { pipelineId: string }) {
  const { nodes, selectedNodeId, selectNode } = useBuilderStore();
  const { mappings } = useMappingStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode) return null;

  const nodeData = selectedNode.data;

  return (
    <div className="absolute right-0 top-0 h-full w-80 bg-[#1a1a1e] border-l border-[#2e2e38] z-10 flex flex-col shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#2e2e38]">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-indigo-400" />
          <span className="text-sm font-semibold text-[#f4f4f5]">
            Configure Node
          </span>
        </div>
        <button
          onClick={() => selectNode(null)}
          className="p-1 hover:bg-[#2e2e38] rounded-lg transition-colors"
        >
          <X className="w-4 h-4 text-[#a1a1aa]" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {nodeData.type === "source" && (
          <>
            {(nodeData as SourceNodeData).sourceType === "postgres" && (
              <PostgresConfigForm nodeId={selectedNode.id} />
            )}
            {(nodeData as SourceNodeData).sourceType === "rest-api" && (
              <RestApiConfigForm nodeId={selectedNode.id} />
            )}
          </>
        )}

        {nodeData.type === "destination" && (
          <OpenMetadataConfigForm
            nodeId={selectedNode.id}
            pipelineId={pipelineId}
          />
        )}

        {nodeData.type === "transform" && (
          <div className="text-sm text-[#a1a1aa]">
            Transform configuration coming soon.
          </div>
        )}
      </div>
    </div>
  );
}
