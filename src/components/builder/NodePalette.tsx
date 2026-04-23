"use client";

import { useBuilderStore } from "@/store/builderStore";
import { Database, Globe, ArrowRightLeft, Plus } from "lucide-react";
import type { Node } from "@xyflow/react";
import type { NodeData } from "@/types/builder";

const sourceNodes = [
  { type: "postgres", label: "PostgreSQL", icon: "🐘", sourceType: "postgres" },
  { type: "rest-api", label: "REST API", icon: "🌐", sourceType: "rest-api" },
  { type: "mysql", label: "MySQL", icon: "🐬", sourceType: "mysql" },
  { type: "mongodb", label: "MongoDB", icon: "🍃", sourceType: "mongodb" },
];

const transformNodes = [
  { type: "rename", label: "Field Rename", icon: "✏️" },
  { type: "filter", label: "Field Filter", icon: "🔽" },
  { type: "static", label: "Static Value", icon: "📌" },
];

export function NodePalette() {
  const { addNode, nodes } = useBuilderStore();

  function addSourceNode(sourceType: string, label: string) {
    const existingSource = nodes.find((n) => n.data.type === "source");
    if (existingSource) {
      alert("Only one source node per pipeline. Remove the existing one first.");
      return;
    }
    const id = `source-${Date.now()}`;
    const node: Node<NodeData> = {
      id,
      type: "source",
      position: { x: 100, y: 200 },
      data: {
        type: "source",
        sourceType,
        label,
        config: {},
        connectionStatus: "untested",
      },
    };
    addNode(node);
  }

  function addTransformNode(transformType: string, label: string) {
    const id = `transform-${Date.now()}`;
    const node: Node<NodeData> = {
      id,
      type: "transform",
      position: { x: 350, y: 200 },
      data: {
        type: "transform",
        transformType: transformType as "rename",
        label,
        config: {},
      },
    };
    addNode(node);
  }

  function addDestinationNode() {
    const existing = nodes.find((n) => n.data.type === "destination");
    if (existing) return;
    const id = `dest-${Date.now()}`;
    const node: Node<NodeData> = {
      id,
      type: "destination",
      position: { x: 600, y: 200 },
      data: {
        type: "destination",
        label: "OpenMetadata",
        omEntityType: "Table",
        config: {},
      },
    };
    addNode(node);
  }

  return (
    <div className="w-52 h-full bg-[#1a1a1e] border-r border-[#2e2e38] flex flex-col overflow-y-auto">
      <div className="px-4 py-3 border-b border-[#2e2e38]">
        <h3 className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider">
          Node Palette
        </h3>
      </div>

      {/* Sources */}
      <div className="p-3">
        <div className="text-[10px] font-semibold text-[#6b6b7b] uppercase tracking-wider mb-2 flex items-center gap-1">
          <Database className="w-3 h-3" /> Sources
        </div>
        <div className="space-y-1">
          {sourceNodes.map((n) => (
            <button
              key={n.sourceType}
              onClick={() => addSourceNode(n.sourceType, n.label)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-[#2e2e38] transition-colors text-left"
            >
              <span>{n.icon}</span>
              {n.label}
              <Plus className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100" />
            </button>
          ))}
        </div>
      </div>

      {/* Transforms */}
      <div className="p-3 border-t border-[#2e2e38]">
        <div className="text-[10px] font-semibold text-[#6b6b7b] uppercase tracking-wider mb-2 flex items-center gap-1">
          <ArrowRightLeft className="w-3 h-3" /> Transforms
        </div>
        <div className="space-y-1">
          {transformNodes.map((n) => (
            <button
              key={n.type}
              onClick={() => addTransformNode(n.type, n.label)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-[#2e2e38] transition-colors text-left"
            >
              <span>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </div>
      </div>

      {/* Destination */}
      <div className="p-3 border-t border-[#2e2e38]">
        <div className="text-[10px] font-semibold text-[#6b6b7b] uppercase tracking-wider mb-2 flex items-center gap-1">
          <Globe className="w-3 h-3" /> Destination
        </div>
        <button
          onClick={addDestinationNode}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-[#2e2e38] transition-colors text-left"
        >
          <span>🎯</span>
          OpenMetadata
        </button>
      </div>
    </div>
  );
}
