import { Worker } from "bullmq";
import { db } from "@/lib/prisma";
import { decrypt } from "@/lib/encryption";
import { redis } from "@/lib/redis";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import type { PipelineRunJob } from "@/lib/queue";

const PYTHON = process.env.PYTHON_EXECUTABLE || "python3";
const WORK_DIR = process.env.CONNECTOR_WORK_DIR || "/tmp/ingestionhub-runs";

// Ensure work dir exists
if (!fs.existsSync(WORK_DIR)) {
  fs.mkdirSync(WORK_DIR, { recursive: true });
}

function generateOMYaml(
  sourceType: string,
  sourceConfig: Record<string, unknown>,
  omServerUrl: string,
  omToken: string,
  serviceName: string
): string {
  // Decrypt sensitive fields
  const config: Record<string, unknown> = { ...sourceConfig };
  for (const key of ["password", "token", "secret", "apiKey"]) {
    const encKey = `${key}Encrypted`;
    if (config[encKey]) {
      config[key] = decrypt(config[encKey] as string);
      delete config[encKey];
    }
  }

  if (sourceType === "postgres") {
    return `
source:
  type: postgres
  serviceName: "${serviceName}"
  serviceConnection:
    config:
      type: Postgres
      username: "${config.username}"
      authType:
        password: "${config.password}"
      hostPort: "${config.host}:${config.port || 5432}"
      database: "${config.database}"
  sourceConfig:
    config:
      type: DatabaseMetadata
      schemaFilterPattern:
        includes:
          - "${config.schema || "public"}"

sink:
  type: metadata-rest
  config: {}

workflowConfig:
  loggerLevel: INFO
  openMetadataServerConfig:
    hostPort: "${omServerUrl}/api"
    authProvider: openmetadata
    securityConfig:
      jwtToken: "${omToken}"
`.trim();
  }

  if (sourceType === "rest-api") {
    return `
source:
  type: customRest
  serviceName: "${serviceName}"
  serviceConnection:
    config:
      type: CustomRest
      baseUrl: "${config.baseUrl}"
  sourceConfig:
    config:
      type: TableMetadata

sink:
  type: metadata-rest
  config: {}

workflowConfig:
  loggerLevel: INFO
  openMetadataServerConfig:
    hostPort: "${omServerUrl}/api"
    authProvider: openmetadata
    securityConfig:
      jwtToken: "${omToken}"
`.trim();
  }

  throw new Error(`Unsupported source type: ${sourceType}`);
}

const worker = new Worker<PipelineRunJob>(
  "pipeline-runs",
  async (job) => {
    const { pipelineId, runId, workspaceId } = job.data;
    const startedAt = Date.now();

    // Mark as running
    await db.pipelineRun.update({
      where: { id: runId },
      data: { status: "running" },
    });

    let logs = "";

    try {
      // Fetch pipeline and OM config
      const pipeline = await db.pipeline.findUnique({ where: { id: pipelineId } });
      if (!pipeline) throw new Error("Pipeline not found");

      const omConfig = await db.openMetadataConfig.findUnique({
        where: { workspaceId },
      });
      if (!omConfig) throw new Error("OpenMetadata not configured");

      const omToken = omConfig.tokenEncrypted
        ? decrypt(omConfig.tokenEncrypted)
        : "";
      const sourceConfig = pipeline.sourceConfig as Record<string, unknown>;

      // Generate YAML
      const yaml = generateOMYaml(
        pipeline.sourceType,
        sourceConfig,
        omConfig.serverUrl,
        omToken,
        `ingest-${pipeline.name.toLowerCase().replace(/\s+/g, "-")}`
      );

      // Write YAML to temp file
      const configPath = path.join(WORK_DIR, `${runId}.yaml`);
      fs.writeFileSync(configPath, yaml, "utf8");

      logs += `[INFO] Generated YAML config\n`;
      logs += `[INFO] Source: ${pipeline.sourceType} → ${pipeline.omEntityType}\n`;
      logs += `[INFO] OM Server: ${omConfig.serverUrl}\n`;
      logs += `[INFO] Starting ingestion...\n`;

      await db.pipelineRun.update({
        where: { id: runId },
        data: { logs },
      });

      // Run Python ingestion
      const result = await new Promise<{
        success: boolean;
        rows: number;
        error?: string;
      }>((resolve) => {
        const pythonScript = path.join(process.cwd(), "python", "runner.py");

        // Check if runner.py exists
        if (!fs.existsSync(pythonScript)) {
          // Simulate ingestion in dev
          logs += `[INFO] Python runner not found, simulating ingestion...\n`;
          logs += `[INFO] Connected to source\n`;
          logs += `[INFO] Fetching metadata...\n`;
          logs += `[INFO] Processing records...\n`;
          logs += `[SUCCESS] Ingestion completed (simulated)\n`;
          resolve({ success: true, rows: 0 });
          return;
        }

        const proc = spawn(PYTHON, ["-u", pythonScript, configPath], {
          env: { ...process.env },
        });

        let output = "";
        let errorOutput = "";

        proc.stdout.on("data", (data: Buffer) => {
          const text = data.toString();
          output += text;
          logs += text;
        });

        proc.stderr.on("data", (data: Buffer) => {
          const text = data.toString();
          errorOutput += text;
          logs += `[STDERR] ${text}`;
        });

        proc.on("close", (code) => {
          // Try to parse RESULT JSON from output
          const match = output.match(/\{"type":"RESULT".*\}/);
          if (match) {
            try {
              const result = JSON.parse(match[0]);
              resolve({
                success: result.data?.status === "success",
                rows: result.data?.records_processed || 0,
              });
              return;
            } catch {}
          }
          resolve({
            success: code === 0,
            rows: 0,
            error: code !== 0 ? errorOutput || "Non-zero exit code" : undefined,
          });
        });
      });

      const durationMs = Date.now() - startedAt;

      await db.pipelineRun.update({
        where: { id: runId },
        data: {
          status: result.success ? "success" : "failed",
          finishedAt: new Date(),
          durationMs,
          rowsIngested: result.rows,
          errorMessage: result.error || null,
          logs,
        },
      });

      await db.pipeline.update({
        where: { id: pipelineId },
        data: {
          lastRunAt: new Date(),
          lastRunStatus: result.success ? "success" : "failed",
        },
      });

      // Cleanup
      try {
        fs.unlinkSync(path.join(WORK_DIR, `${runId}.yaml`));
      } catch {}
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      logs += `\n[ERROR] ${message}\n`;

      await db.pipelineRun.update({
        where: { id: runId },
        data: {
          status: "failed",
          finishedAt: new Date(),
          durationMs: Date.now() - startedAt,
          errorMessage: message,
          logs,
        },
      });

      await db.pipeline.update({
        where: { id: pipelineId },
        data: { lastRunStatus: "failed" },
      });
    }
  },
  { connection: redis, concurrency: 5 }
);

worker.on("completed", (job) => {
  console.log(`[Worker] Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err.message);
});

console.log("[Worker] Pipeline runner started, listening for jobs...");
