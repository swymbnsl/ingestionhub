import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { updatePipelineSchema } from "@/lib/validations";
import { encrypt } from "@/lib/encryption";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const pipeline = await db.pipeline.findUnique({
    where: { id },
    include: {
      runs: {
        orderBy: { startedAt: "desc" },
        take: 20,
      },
    },
  });

  if (!pipeline)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ pipeline });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const parsed = updatePipelineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Encrypt sensitive fields in sourceConfig
  let sourceConfig = parsed.data.sourceConfig;
  if (sourceConfig) {
    const sensitiveKeys = ["password", "token", "secret", "apiKey"];
    const encrypted: Record<string, unknown> = { ...sourceConfig };
    for (const key of sensitiveKeys) {
      if (typeof encrypted[key] === "string" && encrypted[key]) {
        encrypted[`${key}Encrypted`] = encrypt(encrypted[key] as string);
        encrypted[key] = "***";
      }
    }
    sourceConfig = encrypted;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pipeline = await db.pipeline.update({
    where: { id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      status: parsed.data.status,
      omEntityType: parsed.data.omEntityType,
      sourceConfig: sourceConfig as any,
      fieldMappings: parsed.data.fieldMappings as any,
      transformSteps: parsed.data.transformSteps as any,
      scheduleConfig: parsed.data.scheduleConfig as any,
      flowJson: parsed.data.flowJson as any,
    },
  });

  return NextResponse.json({ pipeline });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await db.pipeline.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
