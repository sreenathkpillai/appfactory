import { PrismaClient } from "../src/generated/prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = `admin@${process.env.npm_package_name ?? "app"}.com`;

  const existing = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existing) {
    console.log(`Admin user already exists: ${adminEmail}`);
    return;
  }

  await prisma.user.create({
    data: {
      name: "Admin",
      email: adminEmail,
      hashedPassword: hashSync("changeme123", 12),
      role: "ADMIN",
    },
  });

  console.log(`Admin user created: ${adminEmail} / changeme123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
