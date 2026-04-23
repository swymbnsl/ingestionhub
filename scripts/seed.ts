import { db } from "../src/lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const hashedPassword = await bcrypt.hash("password123", 10);
  const user = await db.user.upsert({
    where: { email: "demo@ingestionhub.dev" },
    update: {},
    create: {
      email: "demo@ingestionhub.dev",
      name: "Demo User",
      password: hashedPassword,
    },
  });

  console.log(`✅ Created user: ${user.email}`);

  // Create workspace
  const workspace = await db.workspace.upsert({
    where: { slug: "demo-workspace" },
    update: {},
    create: {
      name: "Demo Workspace",
      slug: "demo-workspace",
      members: {
        create: {
          userId: user.id,
          role: "owner",
        },
      },
    },
  });

  console.log(`✅ Created workspace: ${workspace.name}`);

  // Create sample pipeline
  const existing = await db.pipeline.findFirst({
    where: { workspaceId: workspace.id, name: "Demo PostgreSQL Pipeline" },
  });

  if (!existing) {
    const pipeline = await db.pipeline.create({
      data: {
        workspaceId: workspace.id,
        name: "Demo PostgreSQL Pipeline",
        description: "A sample pipeline connecting PostgreSQL to OpenMetadata",
        sourceType: "postgres",
        sourceConfig: {
          host: "localhost",
          port: 5432,
          database: "postgres",
          username: "postgres",
          schema: "public",
        },
        fieldMappings: [
          {
            id: "m1",
            sourceField: "table_name",
            destField: "name",
            expression: null,
            mappingType: "direct",
          },
          {
            id: "m2",
            sourceField: "table_comment",
            destField: "description",
            expression: null,
            mappingType: "direct",
          },
        ],
        omEntityType: "Table",
        status: "draft",
      },
    });

    // Create a sample run
    await db.pipelineRun.create({
      data: {
        pipelineId: pipeline.id,
        status: "success",
        triggeredBy: "manual",
        finishedAt: new Date(),
        durationMs: 4523,
        rowsIngested: 42,
        logs: "[INFO] Starting ingestion...\n[INFO] Connected to PostgreSQL\n[INFO] Found 42 tables in schema public\n[SUCCESS] Ingestion completed",
      },
    });

    console.log(`✅ Created sample pipeline: ${pipeline.name}`);
  }

  console.log("✅ Seeding complete!");
  console.log("\n📋 Login credentials:");
  console.log("   Email: demo@ingestionhub.dev");
  console.log("   Password: password123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
