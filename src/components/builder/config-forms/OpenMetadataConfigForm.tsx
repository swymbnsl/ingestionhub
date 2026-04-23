"use client";

import { useBuilderStore } from "@/store/builderStore";
import { useMappingStore } from "@/store/mappingStore";
import { useQuery } from "@tanstack/react-query";
import { FieldMapper } from "@/components/field-mapper/FieldMapper";
import type { DestinationNodeData } from "@/types/builder";

export function OpenMetadataConfigForm({
  nodeId,
  pipelineId,
}: {
  nodeId: string;
  pipelineId: string;
}) {
  const { nodes, updateNodeData } = useBuilderStore();
  const { mappings } = useMappingStore();
  const node = nodes.find((n) => n.id === nodeId);
  const data = node?.data as DestinationNodeData | undefined;

  const entityTypes = [
    "Table",
    "Dashboard",
    "Pipeline",
    "Topic",
    "MlModel",
    "Container",
  ];

  return (
    <div className="space-y-4">
      <div className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider mb-3">
        OpenMetadata Destination
      </div>

      <div>
        <label className="block text-xs font-medium text-[#a1a1aa] mb-1">
          Entity Type
        </label>
        <select
          value={data?.omEntityType || "Table"}
          onChange={(e) => updateNodeData(nodeId, { omEntityType: e.target.value })}
          className="w-full px-3 py-2 bg-[#0f0f10] border border-[#2e2e38] rounded-lg text-sm text-[#f4f4f5] focus:outline-none focus:border-indigo-500"
        >
          {entityTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-3 border-t border-[#2e2e38]">
        <div className="text-xs font-medium text-[#a1a1aa] mb-2">
          Field Mappings ({mappings.length})
        </div>
        <p className="text-[10px] text-[#6b6b7b] mb-3">
          Open the Field Mapper tab below the canvas to configure mappings.
        </p>
      </div>
    </div>
  );
}
