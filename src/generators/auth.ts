import type { GeneratedFile } from "./types.js";
import type { LoadedConfig } from "../config/loader.js";

export function generateAuth(config: LoadedConfig): GeneratedFile[] {
  // Build protected route checks from models
  const protectedChecks = config.derivedModels
    .map((m) => `        nextUrl.pathname.startsWith("/${m.slug}")`)
    .join(" ||\n");

  const matcherRoutes = config.derivedModels
    .map((m) => `    "/${m.slug}/:path*",`)
    .join("\n");

  return [
    {
      path: "src/lib/auth.config.ts",
      content: `import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtected =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/settings") ||
        nextUrl.pathname.startsWith("/admin")${protectedChecks ? " ||\n" + protectedChecks : ""};

      if (isProtected) {
        if (!isLoggedIn) return false;

        if (nextUrl.pathname.startsWith("/admin")) {
          const role = (auth?.user as unknown as Record<string, unknown>)?.role;
          if (role !== "ADMIN") {
            return Response.redirect(new URL("/dashboard", nextUrl));
          }
        }

        return true;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as unknown as Record<string, unknown>).role as string;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        (session.user as unknown as Record<string, unknown>).role = token.role;
      }
      return session;
    },
  },
  providers: [],
};
`,
    },
    {
      path: "src/lib/auth.ts",
      content: `import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compareSync } from "bcryptjs";
import { prisma } from "./prisma";
import { authConfig } from "./auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user) return null;

        const isValid = compareSync(
          credentials.password as string,
          user.hashedPassword
        );

        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
});
`,
    },
    {
      path: "src/app/api/auth/[...nextauth]/route.ts",
      content: `import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
`,
    },
    {
      path: "middleware.ts",
      content: `import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/admin/:path*",
${matcherRoutes}
  ],
};
`,
    },
    {
      path: "src/lib/admin-auth.ts",
      content: `import { auth } from "@/lib/auth";

export async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const role = (session.user as unknown as Record<string, unknown>).role;
  if (role !== "ADMIN") return null;
  return session;
}
`,
    },
    {
      path: "src/types/next-auth.d.ts",
      content: `import "next-auth";

declare module "next-auth" {
  interface User {
    role?: string;
  }
  interface Session {
    user: User & {
      id: string;
      role?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
  }
}
`,
    },
  ];
}
