export interface SourceField {
  name: string;
  type: string;
  nullable?: boolean;
  description?: string;
  sampleValues?: unknown[];
  children?: SourceField[];
}

export interface SourceSchema {
  sourceType: string;
  fields: SourceField[];
  tableName?: string;
  fetchedAt?: string;
}

export interface ConnectorDefinition {
  type: string;
  label: string;
  description: string;
  category: "database" | "api" | "saas" | "file";
  icon: string;
  configSchema: ConnectorConfigSchema;
}

export interface ConnectorConfigSchema {
  fields: ConfigField[];
}

export interface ConfigField {
  key: string;
  label: string;
  type: "text" | "password" | "number" | "boolean" | "select" | "textarea";
  required: boolean;
  default?: unknown;
  placeholder?: string;
  options?: { value: string; label: string }[];
  description?: string;
}
