import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { sourceType, config } = body;

  try {
    if (sourceType === "postgres") {
      const { Client } = await import("pg");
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

      // Get all tables and their columns
      const tablesRes = await client.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = $1 AND table_type = 'BASE TABLE'
        ORDER BY table_name
      `, [config.schema || "public"]);

      const fields = [];
      for (const row of tablesRes.rows.slice(0, 20)) {
        const colsRes = await client.query(`
          SELECT column_name, data_type, is_nullable
          FROM information_schema.columns
          WHERE table_schema = $1 AND table_name = $2
          ORDER BY ordinal_position
        `, [config.schema || "public", row.table_name]);

        fields.push({
          name: row.table_name,
          type: "table",
          children: colsRes.rows.map((col) => ({
            name: col.column_name,
            type: col.data_type,
            nullable: col.is_nullable === "YES",
          })),
        });
      }

      await client.end();
      return NextResponse.json({ fields });
    }

    if (sourceType === "rest-api") {
      const headers: Record<string, string> = {};
      if (config.authType === "Bearer" && config.token) {
        headers["Authorization"] = `Bearer ${config.token}`;
      }
      const res = await fetch(config.baseUrl, {
        headers,
        signal: AbortSignal.timeout(5000),
      });
      const data = await res.json();

      // Infer schema from first item if array
      const sample = Array.isArray(data) ? data[0] : data;
      const fields = sample
        ? Object.entries(sample).map(([key, val]) => ({
            name: key,
            type: typeof val,
            nullable: val === null,
            sampleValues: [val],
          }))
        : [];

      return NextResponse.json({ fields });
    }

    return NextResponse.json({ fields: [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch schema";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
