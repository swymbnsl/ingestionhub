import { decrypt } from "./encryption";

interface OpenMetadataConfigInput {
  serverUrl: string;
  authType: string;
  tokenEncrypted?: string | null;
  token?: string;
}

export interface OMEntityField {
  name: string;
  dataType: string;
  description?: string;
  required?: boolean;
  children?: OMEntityField[];
}

export interface OMEntitySchema {
  entityType: string;
  fields: OMEntityField[];
}

export class OpenMetadataClient {
  private baseUrl: string;
  private token: string;

  constructor(config: OpenMetadataConfigInput) {
    this.baseUrl = config.serverUrl.replace(/\/$/, "");
    if (config.token) {
      this.token = config.token;
    } else if (config.tokenEncrypted) {
      this.token = decrypt(config.tokenEncrypted);
    } else {
      this.token = "";
    }
  }

  private async fetch<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}/api/v1${path}`;
    const res = await globalThis.fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.token}`,
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`OpenMetadata API error ${res.status}: ${text}`);
    }

    return res.json() as Promise<T>;
  }

  async testConnection(): Promise<{ version: string; healthy: boolean }> {
    try {
      const data = await this.fetch<{ version: string }>("/system/version");
      return { version: data.version, healthy: true };
    } catch (err) {
      return { version: "unknown", healthy: false };
    }
  }

  async getEntitySchema(entityType: string): Promise<OMEntitySchema> {
    // Return hardcoded schemas for the known entity types
    return getLocalOMSchema(entityType);
  }

  async createOrUpdateTable(data: Record<string, unknown>): Promise<void> {
    await this.fetch("/tables", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }
}

function getLocalOMSchema(entityType: string): OMEntitySchema {
  const schemas: Record<string, OMEntityField[]> = {
    Table: [
      { name: "name", dataType: "string", required: true },
      { name: "displayName", dataType: "string" },
      { name: "description", dataType: "markdown" },
      { name: "databaseSchema", dataType: "string", required: true },
      {
        name: "columns",
        dataType: "array",
        children: [
          { name: "name", dataType: "string", required: true },
          {
            name: "dataType",
            dataType: "enum",
            required: true,
          },
          { name: "description", dataType: "string" },
          { name: "tags", dataType: "array" },
        ],
      },
      { name: "tags", dataType: "array" },
      { name: "owners", dataType: "array" },
    ],
    Dashboard: [
      { name: "name", dataType: "string", required: true },
      { name: "displayName", dataType: "string" },
      { name: "description", dataType: "markdown" },
      { name: "sourceUrl", dataType: "string" },
      { name: "charts", dataType: "array" },
      { name: "tags", dataType: "array" },
    ],
    Pipeline: [
      { name: "name", dataType: "string", required: true },
      { name: "displayName", dataType: "string" },
      { name: "description", dataType: "markdown" },
      { name: "sourceUrl", dataType: "string" },
      { name: "tasks", dataType: "array" },
    ],
    Topic: [
      { name: "name", dataType: "string", required: true },
      { name: "displayName", dataType: "string" },
      { name: "description", dataType: "markdown" },
      { name: "partitions", dataType: "integer" },
      { name: "replicationFactor", dataType: "integer" },
      { name: "maximumMessageSize", dataType: "integer" },
      { name: "retentionTime", dataType: "number" },
      { name: "cleanupPolicies", dataType: "array" },
    ],
  };

  return {
    entityType,
    fields: schemas[entityType] || schemas["Table"],
  };
}
