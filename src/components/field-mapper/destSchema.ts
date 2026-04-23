import type { OMEntityField } from "@/lib/openmetadata";

const schemas: Record<string, OMEntityField[]> = {
  Table: [
    { name: "name", dataType: "string", required: true },
    { name: "displayName", dataType: "string" },
    { name: "description", dataType: "markdown" },
    { name: "databaseSchema", dataType: "string", required: true },
    { name: "columns", dataType: "array" },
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
  ],
};

export function getLocalOMFields(entityType: string): OMEntityField[] {
  return schemas[entityType] || schemas["Table"];
}
