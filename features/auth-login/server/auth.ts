import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "./auth.config";
import { prisma } from "@/lib/prisma";

/**
 * Full NextAuth configuration with providers.
 *
 * This file is NOT safe for Edge Runtime (uses bcrypt, Prisma).
 * Import from auth.config.ts in middleware instead.
 *
 * The generation engine will:
 * - Resolve the @/lib/prisma import
 * - Add Google/GitHub providers if the variant requires them
 * - Adjust the import path for auth.config based on output location
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string;
        const password = credentials?.password as string;

        if (!email || !password) return null;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.hashedPassword) return null;

        const isValid = await bcrypt.compare(password, user.hashedPassword);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
    // Additional providers (Google, GitHub) are injected by the generation
    // engine when the social-oauth or hybrid variant is selected.
  ],
});
