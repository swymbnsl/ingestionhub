"use client";

import { useCallback, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useBuilderStore } from "@/store/builderStore";
import { SourceNode } from "./nodes/SourceNode";
import { DestinationNode } from "./nodes/DestinationNode";
import { TransformNode } from "./nodes/TransformNode";
import type { NodeData } from "@/types/builder";
import type { Node, Edge } from "@xyflow/react";

const nodeTypes: NodeTypes = {
  source: SourceNode,
  destination: DestinationNode,
  transform: TransformNode,
};

interface PipelineCanvasProps {
  initialNodes?: Node<NodeData>[];
  initialEdges?: Edge[];
}

export function PipelineCanvas({
  initialNodes = [],
  initialEdges = [],
}: PipelineCanvasProps) {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    selectNode,
    loadFlow,
  } = useBuilderStore();

  useEffect(() => {
    if (initialNodes.length > 0 || initialEdges.length > 0) {
      loadFlow(initialNodes, initialEdges);
    }
  }, []);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const handlePaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-right"
        defaultEdgeOptions={{
          type: "smoothstep",
          animated: true,
          style: { stroke: "#3b82f6", strokeWidth: 2 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#2e2e38"
        />
        <Controls
          showZoom
          showFitView
          showInteractive={false}
          position="bottom-right"
        />
      </ReactFlow>
    </div>
  );
}
