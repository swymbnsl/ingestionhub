import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { OpenMetadataClient } from "@/lib/openmetadata";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const member = await db.workspaceMember.findFirst({
    where: { userId: session.user.id },
    select: { workspaceId: true },
  });
  if (!member)
    return NextResponse.json({ error: "No workspace" }, { status: 400 });

  const config = await db.openMetadataConfig.findUnique({
    where: { workspaceId: member.workspaceId },
  });
  if (!config)
    return NextResponse.json({ error: "OM not configured" }, { status: 400 });

  const client = new OpenMetadataClient(config);
  const result = await client.testConnection();

  if (result.healthy) {
    await db.openMetadataConfig.update({
      where: { workspaceId: member.workspaceId },
      data: { isVerified: true, lastTestedAt: new Date() },
    });
  }

  return NextResponse.json(result);
}
