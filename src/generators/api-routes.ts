import type { GeneratedFile } from "./types.js";
import type { LoadedConfig, DerivedModel } from "../config/loader.js";

function generateCollectionRoute(model: DerivedModel): string {
  const requiredFields = model.fields.filter((f) => f.required && f.name !== "slug");
  const zodFields = model.fields
    .map((f) => {
      // Base type
      let zodType: string;
      if (f.type === "Int") zodType = "z.number().int()";
      else if (f.type === "Float") zodType = "z.number()";
      else if (f.type === "Boolean") zodType = "z.boolean()";
      else if (f.type === "DateTime") zodType = "z.string().datetime()";
      else zodType = f.required ? "z.string().min(1)" : "z.string()";

      // Add default if present
      if (f.default !== undefined) {
        if (typeof f.default === "string") {
          zodType += `.default("${f.default}")`;
        } else {
          zodType += `.default(${f.default})`;
        }
      }

      // Optional fields (after default, so default takes precedence)
      if (!f.required && f.default === undefined) zodType += ".optional()";

      return `  ${f.name}: ${zodType},`;
    })
    .join("\n");

  // Build the data object for create
  const dataFields = model.fields
    .map((f) => `      ${f.name}: result.data.${f.name},`)
    .join("\n");

  const belongsToFields = model.belongsTo
    .map((rel) => {
      if (rel.field === "creatorId") {
        return `      ${rel.field}: session.user.id,`;
      }
      return `      ${rel.field}: result.data.${rel.field},`;
    })
    .join("\n");

  // Add belongsTo fields to zod schema if not creatorId
  // FK fields are required — they must point to a valid record
  const extraZodFields = model.belongsTo
    .filter((rel) => rel.field !== "creatorId")
    .map((rel) => `  ${rel.field}: z.string().min(1),`)
    .join("\n");

  return `import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

// GET /api/${model.slug} — List all
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.${model.camel}.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

// POST /api/${model.slug} — Create
const createSchema = z.object({
${zodFields}
${extraZodFields}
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

  const item = await prisma.${model.camel}.create({
    data: {
${dataFields}
${belongsToFields}
    },
  });
  return NextResponse.json(item, { status: 201 });
}
`;
}

function generateItemRoute(model: DerivedModel): string {
  return `import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/${model.slug}/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await prisma.${model.camel}.findUnique({ where: { id } });
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(item);
}

// PUT /api/${model.slug}/[id]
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

  const item = await prisma.${model.camel}.update({
    where: { id },
    data: body,
  });
  return NextResponse.json(item);
}

// DELETE /api/${model.slug}/[id]
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.${model.camel}.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
`;
}

export function generateApiRoutes(config: LoadedConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // Health check
  files.push({
    path: "src/app/api/health/route.ts",
    content: `import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ status: "ok", timestamp: new Date().toISOString() });
}
`,
  });

  // Per-model routes
  for (const model of config.derivedModels) {
    files.push({
      path: `src/app/api/${model.slug}/route.ts`,
      content: generateCollectionRoute(model),
    });
    files.push({
      path: `src/app/api/${model.slug}/[id]/route.ts`,
      content: generateItemRoute(model),
    });
  }

  return files;
}
