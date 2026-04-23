import { z } from "zod";

export const createPipelineSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().optional(),
  sourceType: z.string().min(1, "Source type is required"),
  omEntityType: z
    .enum(["Table", "Dashboard", "Pipeline", "Topic", "MlModel", "Container"])
    .default("Table"),
});

export const updatePipelineSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  status: z.enum(["draft", "active", "paused"]).optional(),
  sourceConfig: z.record(z.string(), z.unknown()).optional(),
  fieldMappings: z.array(z.unknown()).optional(),
  transformSteps: z.array(z.unknown()).optional(),
  scheduleConfig: z.record(z.string(), z.unknown()).nullable().optional(),
  flowJson: z.record(z.string(), z.unknown()).nullable().optional(),
  omEntityType: z
    .enum(["Table", "Dashboard", "Pipeline", "Topic", "MlModel", "Container"])
    .optional(),
});

export const omConfigSchema = z.object({
  serverUrl: z.string().url("Must be a valid URL"),
  authType: z.enum(["PAT", "OAuth"]),
  token: z.string().min(1, "Token is required"),
});

export const postgresConfigSchema = z.object({
  host: z.string().min(1, "Host is required"),
  port: z.number().int().min(1).max(65535),
  database: z.string().min(1, "Database name is required"),
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  ssl: z.boolean(),
  schema: z.string(),
});

export const restApiConfigSchema = z.object({
  baseUrl: z.string().url("Must be a valid URL"),
  authType: z.enum(["None", "Bearer", "Basic", "ApiKey"]),
  token: z.string().optional(),
  username: z.string().optional(),
  password: z.string().optional(),
  apiKey: z.string().optional(),
  apiKeyHeader: z.string().optional(),
  dataPath: z.string(),
  paginationType: z.enum(["None", "Page", "Cursor", "Offset"]),
});

export const fieldMappingSchema = z.object({
  sourceField: z.string().nullable(),
  destField: z.string(),
  expression: z.string().nullable().optional(),
  mappingType: z
    .enum(["direct", "expression", "static"])
    .default("direct"),
  staticValue: z.string().nullable().optional(),
});

export type CreatePipelineInput = z.infer<typeof createPipelineSchema>;
export type UpdatePipelineInput = z.infer<typeof updatePipelineSchema>;
export type OMConfigInput = z.infer<typeof omConfigSchema>;
export type PostgresConfigInput = z.infer<typeof postgresConfigSchema>;
export type RestApiConfigInput = z.infer<typeof restApiConfigSchema>;
export type FieldMappingInput = z.infer<typeof fieldMappingSchema>;
