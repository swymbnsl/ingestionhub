"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { useState } from "react";
import { CheckCircle2, XCircle, Loader2, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBuilderStore } from "@/store/builderStore";
import type { SourceNodeData } from "@/types/builder";
import type { Node } from "@xyflow/react";

const sourceColors: Record<string, string> = {
  postgres: "#3b82f6",
  mysql: "#f97316",
  mongodb: "#22c55e",
  "rest-api": "#8b5cf6",
  s3: "#f59e0b",
  "google-sheets": "#10b981",
};

const sourceLabels: Record<string, string> = {
  postgres: "PostgreSQL",
  mysql: "MySQL",
  mongodb: "MongoDB",
  "rest-api": "REST API",
  s3: "Amazon S3",
  "google-sheets": "Google Sheets",
};

const sourceIcons: Record<string, string> = {
  postgres: "🐘",
  mysql: "🐬",
  mongodb: "🍃",
  "rest-api": "🌐",
  s3: "☁️",
  "google-sheets": "📊",
};

export function SourceNode({ id, data, selected }: NodeProps<Node<SourceNodeData>>) {
  const [testing, setTesting] = useState(false);
  const { updateNodeData } = useBuilderStore();
  const color = sourceColors[data.sourceType] || "#6366f1";

  async function testConnection() {
    setTesting(true);
    try {
      const res = await fetch(`/api/pipelines/placeholder/test-connection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceType: data.sourceType, config: data.config }),
      });
      const result = await res.json();
      updateNodeData(id, {
        connectionStatus: result.success ? "success" : "failed",
      });
    } catch {
      updateNodeData(id, { connectionStatus: "failed" });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div
      className={cn(
        "bg-[#1a1a1e] border rounded-xl min-w-[200px] shadow-lg transition-all",
        selected
          ? "border-[#3b82f6] shadow-blue-500/20"
          : "border-[#2e2e38] hover:border-[#3a3a45]"
      )}
    >
      {/* Header */}
      <div
        className="px-4 py-3 rounded-t-xl flex items-center gap-2.5"
        style={{ background: `${color}20`, borderBottom: `1px solid ${color}30` }}
      >
        <span className="text-lg">{sourceIcons[data.sourceType] || "📦"}</span>
        <div>
          <div className="text-xs font-semibold text-[#f4f4f5]">
            {data.label || sourceLabels[data.sourceType] || "Source"}
          </div>
          <div className="text-[10px]" style={{ color }}>
            Source
          </div>
        </div>
        {/* Connection status */}
        <div className="ml-auto">
          {data.connectionStatus === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-green-400" />
          ) : data.connectionStatus === "failed" ? (
            <XCircle className="w-4 h-4 text-red-400" />
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <div className="text-xs text-[#a1a1aa] mb-3">
          {Object.entries(data.config || {}).slice(0, 2).map(([k, v]) => (
            <div key={k} className="flex items-center gap-1 truncate">
              <span className="text-[#6b6b7b]">{k}:</span>
              <span className="text-[#f4f4f5] truncate max-w-28">
                {typeof v === "object" ? "..." : String(v).replace(/./g, (c, i) => i < 2 ? c : i > String(v).length - 3 ? c : "*")}
              </span>
            </div>
          ))}
          {Object.keys(data.config || {}).length === 0 && (
            <span className="text-[#6b6b7b] italic">Not configured</span>
          )}
        </div>
        <button
          onClick={testConnection}
          disabled={testing || Object.keys(data.config || {}).length === 0}
          className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2e2e38] text-[#a1a1aa] hover:text-[#f4f4f5] hover:border-[#3a3a45] transition-colors disabled:opacity-40"
        >
          {testing ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Wifi className="w-3 h-3" />
          )}
          Test Connection
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-[#3b82f6] !border-[#1a1a1e] !w-3 !h-3"
      />
    </div>
  );
}
