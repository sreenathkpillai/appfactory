import type { GeneratedFile } from "./types.js";
import type { LoadedConfig, DerivedModel } from "../config/loader.js";

function generateModelBlock(model: DerivedModel): string {
  const lines: string[] = [];
  lines.push(`model ${model.pascal} {`);
  lines.push(`  id        String   @id @default(cuid())`);

  for (const field of model.fields) {
    const optional = !field.required ? "?" : "";
    const prismaType: string = field.type;

    let line = `  ${field.name.padEnd(12)} ${prismaType}${optional}`;

    if (field.unique) line += " @unique";
    if (field.default !== undefined) {
      if (typeof field.default === "string") {
        line += ` @default("${field.default}")`;
      } else {
        line += ` @default(${field.default})`;
      }
    }

    // Add enum comment
    if (field.enumValues && field.enumValues.length > 0) {
      line += ` // ${field.enumValues.join(" | ")}`;
    }

    lines.push(line);
  }

  // Relations (belongsTo)
  for (const rel of model.belongsTo) {
    const fieldName = rel.field; // e.g., "creatorId"
    const relationName = fieldName.replace(/Id$/, ""); // e.g., "creator"
    lines.push(`  ${fieldName.padEnd(12)} String`);
    lines.push(`  ${relationName.padEnd(12)} ${rel.model}    @relation(fields: [${fieldName}], references: [id], onDelete: ${rel.onDelete})`);
  }

  lines.push(`  createdAt  DateTime @default(now())`);
  lines.push(`  updatedAt  DateTime @updatedAt`);

  // Indexes — per spec 4.2: @@index on every FK and every unique field
  const indexes: string[] = [];
  for (const field of model.fields) {
    if (field.unique) {
      indexes.push(`  @@index([${field.name}])`);
    }
  }
  for (const rel of model.belongsTo) {
    indexes.push(`  @@index([${rel.field}])`);
  }

  if (indexes.length > 0) {
    lines.push("");
    lines.push(...indexes);
  }

  lines.push("}");
  return lines.join("\n");
}

function generateUserRelations(config: LoadedConfig): string {
  // Collect all relations that point to User
  const userRelations: string[] = [];
  for (const model of config.derivedModels) {
    for (const rel of model.belongsTo) {
      if (rel.model === "User") {
        const relationName = rel.field.replace(/Id$/, "");
        userRelations.push(`  ${relationName}${model.pascalPlural} ${model.pascal}[]`);
      }
    }
  }
  return userRelations.join("\n");
}

function generateModelRelations(config: LoadedConfig): Map<string, string[]> {
  // For non-User models, generate hasMany reverse relations
  const reverseRels = new Map<string, string[]>();

  for (const model of config.derivedModels) {
    for (const rel of model.belongsTo) {
      if (rel.model !== "User") {
        const existing = reverseRels.get(rel.model) ?? [];
        const relationName = rel.field.replace(/Id$/, "");
        existing.push(`  ${relationName}${model.pascalPlural} ${model.pascal}[]`);
        reverseRels.set(rel.model, existing);
      }
    }
  }

  return reverseRels;
}

export function generateDatabase(config: LoadedConfig): GeneratedFile[] {
  const userRelations = generateUserRelations(config);
  const modelReverseRels = generateModelRelations(config);

  const schema = `// ─── ${config.app.name} — Prisma Schema ───

generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model User {
  id             String   @id @default(cuid())
  email          String   @unique
  name           String?
  hashedPassword String
  role           String   @default("MEMBER") // ADMIN | MEMBER | VIEWER
  avatarUrl      String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
${userRelations ? "\n" + userRelations + "\n" : ""}
  @@index([email])
}

${config.derivedModels
  .map((model) => {
    let block = generateModelBlock(model);
    // Insert reverse relations if any
    const reverseRels = modelReverseRels.get(model.pascal);
    if (reverseRels) {
      const closingBrace = block.lastIndexOf("}");
      block =
        block.slice(0, closingBrace) +
        "\n" +
        reverseRels.join("\n") +
        "\n" +
        block.slice(closingBrace);
    }
    return block;
  })
  .join("\n\n")}
`;

  const seed = `import "dotenv/config";
import ws from "ws";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { hashSync } from "bcryptjs";

neonConfig.webSocketConstructor = ws;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Create admin user
  await prisma.user.upsert({
    where: { email: "admin@${config.app.slug}.com" },
    update: {},
    create: {
      email: "admin@${config.app.slug}.com",
      name: "Admin",
      hashedPassword: hashSync("changeme123", 10),
      role: "ADMIN",
    },
  });

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
`;

  return [
    { path: "prisma/schema.prisma", content: schema },
    { path: "prisma/seed.ts", content: seed },
  ];
}
