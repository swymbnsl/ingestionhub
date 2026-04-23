"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn } from "@/lib/utils";
import type { TransformNodeData } from "@/types/builder";
import type { Node } from "@xyflow/react";

const transformIcons: Record<string, string> = {
  rename: "✏️",
  filter: "🔽",
  static: "📌",
  jsonpath: "🔍",
};

const transformLabels: Record<string, string> = {
  rename: "Field Rename",
  filter: "Field Filter",
  static: "Static Value",
  jsonpath: "JSON Path",
};

export function TransformNode({
  data,
  selected,
}: NodeProps<Node<TransformNodeData>>) {
  return (
    <div
      className={cn(
        "bg-[#1a1a1e] border rounded-xl min-w-[180px] shadow-lg transition-all",
        selected
          ? "border-[#8b5cf6] shadow-violet-500/20"
          : "border-[#2e2e38] hover:border-[#3a3a45]"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-[#8b5cf6] !border-[#1a1a1e] !w-3 !h-3"
      />

      <div
        className="px-4 py-3 rounded-t-xl flex items-center gap-2.5"
        style={{
          background: "#8b5cf620",
          borderBottom: "1px solid #8b5cf630",
        }}
      >
        <span className="text-lg">
          {transformIcons[data.transformType] || "⚙️"}
        </span>
        <div>
          <div className="text-xs font-semibold text-[#f4f4f5]">
            {data.label || transformLabels[data.transformType] || "Transform"}
          </div>
          <div className="text-[10px] text-violet-400">Transform</div>
        </div>
      </div>

      <div className="px-4 py-3 text-xs text-[#a1a1aa]">
        {JSON.stringify(data.config).slice(0, 60)}...
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-[#8b5cf6] !border-[#1a1a1e] !w-3 !h-3"
      />
    </div>
  );
}
