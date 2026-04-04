// Template: replace {{MODEL_NAME}} and {{MODEL_SLUG}} during assembly
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// GET /api/{{MODEL_SLUG}} — List all items
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.{{MODEL_SLUG}}.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

// POST /api/{{MODEL_SLUG}} — Create item
const createSchema = z.object({
  // Fields are populated per-model during assembly
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = createSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  const item = await prisma.{{MODEL_SLUG}}.create({
    data: { ...result.data, creatorId: session.user.id },
  });
  return NextResponse.json(item, { status: 201 });
}
