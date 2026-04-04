// Template: replace {{MODEL_NAME}} and {{MODEL_SLUG}} during assembly
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/{{MODEL_SLUG}}/[id] — Get single item
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await prisma.{{MODEL_SLUG}}.findUnique({ where: { id } });
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(item);
}

// PUT /api/{{MODEL_SLUG}}/[id] — Update item
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const item = await prisma.{{MODEL_SLUG}}.update({
    where: { id },
    data: body,
  });
  return NextResponse.json(item);
}

// DELETE /api/{{MODEL_SLUG}}/[id] — Delete item
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.{{MODEL_SLUG}}.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
