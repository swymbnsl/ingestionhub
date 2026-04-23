export type NodeType = "source" | "transform" | "destination";

export interface SourceNodeData {
  [key: string]: unknown;
  type: "source";
  sourceType: string;
  label: string;
  config: Record<string, unknown>;
  connectionStatus?: "untested" | "success" | "failed";
}

export interface TransformNodeData {
  [key: string]: unknown;
  type: "transform";
  transformType: "rename" | "filter" | "static" | "jsonpath";
  label: string;
  config: Record<string, unknown>;
}

export interface DestinationNodeData {
  [key: string]: unknown;
  type: "destination";
  label: string;
  omEntityType: string;
  config: Record<string, unknown>;
}


export type NodeData =
  | SourceNodeData
  | TransformNodeData
  | DestinationNodeData;

export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

export interface FlowState {
  nodes: FlowNode[];
  edges: FlowEdge[];
}
