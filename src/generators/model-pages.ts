import type { GeneratedFile } from "./types.js";
import type { LoadedConfig, DerivedModel } from "../config/loader.js";

function generateServerPage(model: DerivedModel): string {
  const displayField = model.fields.find((f) => f.name === "name" || f.name === "title")?.name ?? model.fields[0]?.name ?? "id";

  const dtoFields = [
    "id: item.id,",
    `${displayField}: item.${displayField},`,
    "createdAt: item.createdAt.toISOString(),",
  ];

  // Add status if present
  const hasStatus = model.fields.some((f) => f.name === "status");
  if (hasStatus) {
    dtoFields.push("status: item.status,");
  }

  // Add description if present
  const hasDescription = model.fields.some((f) => f.name === "description");
  if (hasDescription) {
    dtoFields.push("description: item.description,");
  }

  return `import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ${model.pascal}PageClient } from "./${model.camel}-page-client";

export default async function ${model.pascal}Page() {
  const session = await auth();

  const items = await prisma.${model.camel}.findMany({
    orderBy: { createdAt: "desc" },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const serialized = items.map((item: any) => ({
    ${dtoFields.join("\n    ")}
  }));

  return (
    <${model.pascal}PageClient
      items={serialized}
      userName={session?.user?.name ?? "Member"}
    />
  );
}
`;
}

function generateClientPage(model: DerivedModel): string {
  const displayField = model.fields.find((f) => f.name === "name" || f.name === "title")?.name ?? model.fields[0]?.name ?? "id";
  const hasStatus = model.fields.some((f) => f.name === "status");
  const hasDescription = model.fields.some((f) => f.name === "description");

  const interfaceFields = [
    "    id: string;",
    `    ${displayField}: string;`,
    "    createdAt: string;",
  ];
  if (hasStatus) interfaceFields.push("    status: string | null;");
  if (hasDescription) interfaceFields.push("    description: string | null;");

  return `"use client";

import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface ${model.pascal}PageClientProps {
  items: Array<{
${interfaceFields.join("\n")}
  }>;
  userName: string;
}

export function ${model.pascal}PageClient({ items, userName }: ${model.pascal}PageClientProps) {
  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
      <motion.div variants={staggerItem} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">${model.pascalPlural}</h1>
          <p className="text-text-secondary text-sm mt-1">
            {items.length} ${model.camelPlural} total
          </p>
        </div>
      </motion.div>

      {items.length === 0 ? (
        <motion.div variants={staggerItem}>
          <Card>
            <p className="text-text-secondary text-center py-8">
              No ${model.camelPlural} yet. Create your first one!
            </p>
          </Card>
        </motion.div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <motion.div key={item.id} variants={staggerItem}>
              <Card>
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-text-primary">{item.${displayField}}</h3>
${hasStatus ? `                  {item.status && (
                    <Badge
                      variant="subtle"
                      color={item.status === "ACTIVE" || item.status === "DONE" ? "success" : item.status === "ARCHIVED" ? "neutral" : "primary"}
                      size="sm"
                    >
                      {item.status}
                    </Badge>
                  )}` : ""}
                </div>
${hasDescription ? `                {item.description && (
                  <p className="text-sm text-text-secondary mt-2 line-clamp-2">{item.description}</p>
                )}` : ""}
                <p className="text-xs text-text-tertiary mt-3">{formatDate(item.createdAt)}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
`;
}

export function generateModelPages(config: LoadedConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  for (const model of config.derivedModels) {
    files.push({
      path: `src/app/(portal)/${model.slug}/page.tsx`,
      content: generateServerPage(model),
    });
    files.push({
      path: `src/app/(portal)/${model.slug}/${model.camel}-page-client.tsx`,
      content: generateClientPage(model),
    });
  }

  return files;
}
