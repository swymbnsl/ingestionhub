import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { createPipelineSchema } from "@/lib/validations";

async function getWorkspaceId(userId: string): Promise<string | null> {
  const member = await db.workspaceMember.findFirst({
    where: { userId },
    select: { workspaceId: true },
    orderBy: { workspace: { createdAt: "asc" } },
  });
  return member?.workspaceId || null;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspaceId = await getWorkspaceId(session.user.id);
  if (!workspaceId) {
    return NextResponse.json({ pipelines: [] });
  }

  const pipelines = await db.pipeline.findMany({
    where: { workspaceId },
    orderBy: { updatedAt: "desc" },
    include: {
      runs: {
        orderBy: { startedAt: "desc" },
        take: 1,
        select: { id: true, status: true, startedAt: true, rowsIngested: true },
      },
    },
  });

  return NextResponse.json({ pipelines });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createPipelineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  let workspaceId = await getWorkspaceId(session.user.id);

  // Auto-create workspace if user doesn't have one
  if (!workspaceId) {
    const ws = await db.workspace.create({
      data: {
        name: `${session.user.name || session.user.email}'s Workspace`,
        slug: `ws-${session.user.id!.slice(0, 8)}`,
        members: {
          create: { userId: session.user.id!, role: "owner" },
        },
      },
    });
    workspaceId = ws.id;
  }

  const pipeline = await db.pipeline.create({
    data: {
      workspaceId,
      name: parsed.data.name,
      description: parsed.data.description,
      sourceType: parsed.data.sourceType,
      sourceConfig: {},
      fieldMappings: [],
      omEntityType: parsed.data.omEntityType,
    },
  });

  return NextResponse.json({ pipeline }, { status: 201 });
}
