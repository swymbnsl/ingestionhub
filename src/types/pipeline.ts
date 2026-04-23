export type PipelineStatus = "draft" | "active" | "paused" | "error";
export type RunStatus =
  | "queued"
  | "running"
  | "success"
  | "failed"
  | "cancelled";
export type TriggerType = "schedule" | "manual" | "api";
export type OMEntityType =
  | "Table"
  | "Dashboard"
  | "Pipeline"
  | "Topic"
  | "MlModel"
  | "Container";

export interface FieldMapping {
  id: string;
  sourceField: string | null;
  destField: string;
  expression: string | null;
  mappingType: "direct" | "expression" | "static";
  staticValue?: string | null;
}

export interface ScheduleConfig {
  cron: string;
  timezone: string;
  enabled: boolean;
}

export interface Pipeline {
  id: string;
  workspaceId: string;
  name: string;
  description?: string | null;
  status: PipelineStatus;
  sourceType: string;
  sourceConfig: Record<string, unknown>;
  fieldMappings: FieldMapping[];
  omEntityType: OMEntityType;
  transformSteps: unknown[];
  scheduleConfig?: ScheduleConfig | null;
  flowJson?: unknown | null;
  createdAt: string;
  updatedAt: string;
  lastRunAt?: string | null;
  lastRunStatus?: string | null;
  runs?: PipelineRun[];
}

export interface PipelineRun {
  id: string;
  pipelineId: string;
  status: RunStatus;
  triggeredBy: TriggerType;
  startedAt: string;
  finishedAt?: string | null;
  durationMs?: number | null;
  rowsIngested?: number | null;
  errorMessage?: string | null;
  logPath?: string | null;
  logs?: string | null;
}
