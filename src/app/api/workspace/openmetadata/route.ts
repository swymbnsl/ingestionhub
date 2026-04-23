import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { encrypt } from "@/lib/encryption";
import { omConfigSchema } from "@/lib/validations";

async function getWorkspaceId(userId: string) {
  const member = await db.workspaceMember.findFirst({
    where: { userId },
    select: { workspaceId: true },
  });
  return member?.workspaceId || null;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspaceId = await getWorkspaceId(session.user.id);
  if (!workspaceId)
    return NextResponse.json({ config: null });

  const config = await db.openMetadataConfig.findUnique({
    where: { workspaceId },
    select: {
      id: true,
      serverUrl: true,
      authType: true,
      isVerified: true,
      lastTestedAt: true,
    },
  });

  return NextResponse.json({ config });
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = omConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  let workspaceId = await getWorkspaceId(session.user.id);
  if (!workspaceId) {
    const ws = await db.workspace.create({
      data: {
        name: `${session.user.name || session.user.email}'s Workspace`,
        slug: `ws-${session.user.id!.slice(0, 8)}`,
        members: { create: { userId: session.user.id!, role: "owner" } },
      },
    });
    workspaceId = ws.id;
  }

  const tokenEncrypted = encrypt(parsed.data.token);

  const config = await db.openMetadataConfig.upsert({
    where: { workspaceId },
    create: {
      workspaceId,
      serverUrl: parsed.data.serverUrl,
      authType: parsed.data.authType,
      tokenEncrypted,
      isVerified: false,
    },
    update: {
      serverUrl: parsed.data.serverUrl,
      authType: parsed.data.authType,
      tokenEncrypted,
      isVerified: false,
    },
    select: { id: true, serverUrl: true, authType: true, isVerified: true },
  });

  return NextResponse.json({ config });
}
