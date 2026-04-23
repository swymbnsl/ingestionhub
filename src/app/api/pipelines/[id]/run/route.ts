import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { enqueuePipelineRun } from "@/lib/queue";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const pipeline = await db.pipeline.findUnique({ where: { id } });
  if (!pipeline)
    return NextResponse.json({ error: "Pipeline not found" }, { status: 404 });

  // Create a run record
  const run = await db.pipelineRun.create({
    data: {
      pipelineId: id,
      status: "queued",
      triggeredBy: "manual",
    },
  });

  // Update pipeline last run info
  await db.pipeline.update({
    where: { id },
    data: { lastRunAt: new Date(), lastRunStatus: "queued" },
  });

  // Enqueue job
  try {
    await enqueuePipelineRun({
      pipelineId: id,
      runId: run.id,
      workspaceId: pipeline.workspaceId,
    });
  } catch (err) {
    // If Redis is unavailable, run inline (for dev without Redis)
    console.warn("Queue unavailable, marking run as failed:", err);
    await db.pipelineRun.update({
      where: { id: run.id },
      data: {
        status: "failed",
        errorMessage: "Queue service unavailable. Please start Redis.",
        finishedAt: new Date(),
      },
    });
  }

  return NextResponse.json({ runId: run.id, status: run.status });
}
