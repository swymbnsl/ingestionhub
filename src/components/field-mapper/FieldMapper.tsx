"use client";

import { useMappingStore } from "@/store/mappingStore";
import { useBuilderStore } from "@/store/builderStore";
import { useQuery } from "@tanstack/react-query";
import { Wand2, X, Plus, ArrowRight } from "lucide-react";
import type { SourceField } from "@/types/connector";
import type { OMEntityField } from "@/lib/openmetadata";
import type { SourceNodeData, DestinationNodeData } from "@/types/builder";
import type { FieldMapping } from "@/types/pipeline";
import { getLocalOMFields } from "./destSchema";

export function FieldMapper({ pipelineId }: { pipelineId: string }) {
  const { nodes } = useBuilderStore();
  const { mappings, addMapping, removeMapping, updateMapping, autoMap } =
    useMappingStore();

  const sourceNode = nodes.find((n) => n.data.type === "source");
  const destNode = nodes.find((n) => n.data.type === "destination");

  const sourceType = (sourceNode?.data as SourceNodeData | undefined)?.sourceType;
  const sourceConfig = (sourceNode?.data as SourceNodeData | undefined)?.config;
  const omEntityType =
    (destNode?.data as DestinationNodeData | undefined)?.omEntityType || "Table";

  // Fetch live source schema
  const { data: schemaData, isLoading: schemaLoading } = useQuery({
    queryKey: ["source-schema", sourceType, JSON.stringify(sourceConfig)],
    queryFn: () =>
      fetch("/api/source-schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceType, config: sourceConfig }),
      }).then((r) => r.json()),
    enabled: !!sourceType && Object.keys(sourceConfig || {}).length > 0,
  });

  const sourceFields: SourceField[] = schemaData?.fields || [];
  const destFields: OMEntityField[] = getLocalOMFields(omEntityType);

  const flatSourceFields = flattenFields(sourceFields);
  const flatDestFields = destFields.map((f) => f.name);

  function handleAutoMap() {
    autoMap(flatSourceFields, flatDestFields);
  }

  function addEmptyMapping() {
    const id = `mapping-${Date.now()}`;
    addMapping({
      id,
      sourceField: null,
      destField: flatDestFields[0] || "",
      expression: null,
      mappingType: "direct",
    });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2e2e38]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#f4f4f5]">
            Field Mapper
          </span>
          <span className="text-[10px] text-[#a1a1aa] bg-[#2e2e38] px-1.5 py-0.5 rounded-full">
            {mappings.length} mappings
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleAutoMap}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-colors"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Auto-map
          </button>
          <button
            onClick={addEmptyMapping}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-[#2e2e38] rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-[1fr_auto_1fr_auto] gap-2 px-4 py-2 bg-[#0f0f10] border-b border-[#2e2e38]">
        <div className="text-[10px] font-semibold text-[#6b6b7b] uppercase tracking-wider">
          Source Field ({sourceType || "not configured"})
        </div>
        <div className="w-6" />
        <div className="text-[10px] font-semibold text-[#6b6b7b] uppercase tracking-wider">
          OpenMetadata Field ({omEntityType})
        </div>
        <div className="w-6" />
      </div>

      {/* Mappings list */}
      <div className="flex-1 overflow-y-auto">
        {mappings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <ArrowRight className="w-8 h-8 text-[#a1a1aa] mb-3" />
            <p className="text-sm text-[#a1a1aa] mb-2">No field mappings</p>
            <p className="text-xs text-[#6b6b7b]">
              Use Auto-map or Add to create mappings
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#1a1a1e]">
            {mappings.map((mapping) => (
              <MappingRow
                key={mapping.id}
                mapping={mapping}
                sourceFields={flatSourceFields}
                destFields={flatDestFields}
                onUpdate={(updates) => updateMapping(mapping.id, updates)}
                onRemove={() => removeMapping(mapping.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MappingRow({
  mapping,
  sourceFields,
  destFields,
  onUpdate,
  onRemove,
}: {
  mapping: FieldMapping;
  sourceFields: string[];
  destFields: string[];
  onUpdate: (updates: Partial<FieldMapping>) => void;
  onRemove: () => void;
}) {
  const selectCls =
    "w-full px-2 py-1.5 bg-[#0f0f10] border border-[#2e2e38] rounded text-xs text-[#f4f4f5] focus:outline-none focus:border-indigo-500";

  return (
    <div className="grid grid-cols-[1fr_auto_1fr_auto] gap-2 px-4 py-2.5 items-center hover:bg-[#0f0f10]">
      <select
        value={mapping.sourceField || ""}
        onChange={(e) =>
          onUpdate({ sourceField: e.target.value || null })
        }
        className={selectCls}
      >
        <option value="">— Select source field —</option>
        {sourceFields.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>

      <ArrowRight className="w-4 h-4 text-[#3a3a45] flex-shrink-0" />

      <select
        value={mapping.destField}
        onChange={(e) => onUpdate({ destField: e.target.value })}
        className={selectCls}
      >
        {destFields.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>

      <button
        onClick={onRemove}
        className="p-1 text-[#6b6b7b] hover:text-red-400 rounded transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function flattenFields(fields: SourceField[], prefix = ""): string[] {
  const result: string[] = [];
  for (const field of fields) {
    const name = prefix ? `${prefix}.${field.name}` : field.name;
    if (field.children && field.children.length > 0) {
      // For table-type, include both the parent and children
      result.push(name);
      result.push(...flattenFields(field.children, name));
    } else {
      result.push(name);
    }
  }
  return result;
}
