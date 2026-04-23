import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { sourceType, config } = body;

  try {
    if (sourceType === "postgres") {
      // Test PostgreSQL connection
      const { Client } = await import("pg").catch(() => {
        throw new Error("pg package not available");
      });
      const client = new Client({
        host: config.host,
        port: config.port || 5432,
        database: config.database,
        user: config.username,
        password: config.password,
        ssl: config.ssl ? { rejectUnauthorized: false } : false,
        connectionTimeoutMillis: 5000,
      });
      await client.connect();
      const res = await client.query("SELECT version()");
      await client.end();
      return NextResponse.json({
        success: true,
        message: res.rows[0]?.version || "Connected successfully",
      });
    }

    if (sourceType === "rest-api") {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (config.authType === "Bearer" && config.token) {
        headers["Authorization"] = `Bearer ${config.token}`;
      } else if (config.authType === "ApiKey" && config.apiKey) {
        headers[config.apiKeyHeader || "X-API-Key"] = config.apiKey;
      }
      const res = await fetch(config.baseUrl, {
        method: "GET",
        headers,
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      return NextResponse.json({
        success: true,
        message: `Connected — HTTP ${res.status}`,
      });
    }

    return NextResponse.json({ success: true, message: "Connection simulated" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Connection failed";
    return NextResponse.json({ success: false, error: message }, { status: 200 });
  }
}
