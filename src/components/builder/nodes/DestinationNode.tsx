"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn } from "@/lib/utils";
import type { DestinationNodeData } from "@/types/builder";
import type { Node } from "@xyflow/react";

export function DestinationNode({
  data,
  selected,
}: NodeProps<Node<DestinationNodeData>>) {
  return (
    <div
      className={cn(
        "bg-[#1a1a1e] border rounded-xl min-w-[200px] shadow-lg transition-all",
        selected
          ? "border-[#10b981] shadow-emerald-500/20"
          : "border-[#2e2e38] hover:border-[#3a3a45]"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-[#10b981] !border-[#1a1a1e] !w-3 !h-3"
      />

      {/* Header */}
      <div
        className="px-4 py-3 rounded-t-xl flex items-center gap-2.5"
        style={{
          background: "#10b98120",
          borderBottom: "1px solid #10b98130",
        }}
      >
        <span className="text-lg">🎯</span>
        <div>
          <div className="text-xs font-semibold text-[#f4f4f5]">
            OpenMetadata
          </div>
          <div className="text-[10px] text-emerald-400">Destination</div>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#a1a1aa]">Entity Type</span>
          <span className="text-[#f4f4f5] font-medium">
            {data.omEntityType || "Table"}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-[#a1a1aa]">Status</span>
          <span className="text-emerald-400 font-medium text-[10px]">✓ Connected</span>
        </div>
      </div>
    </div>
  );
}
