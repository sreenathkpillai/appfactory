import type { NextAuthConfig } from "next-auth";

/**
 * NextAuth edge-safe configuration.
 *
 * This config is safe to import in middleware (Edge Runtime).
 * It does NOT include providers that require Node.js APIs (like bcrypt).
 * The full config with providers is in auth.ts.
 */
export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtected =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/settings") ||
        nextUrl.pathname.startsWith("/admin");

      if (isProtected) {
        if (!isLoggedIn) return false;

        if (nextUrl.pathname.startsWith("/admin")) {
          const role = (auth?.user as unknown as Record<string, unknown>)
            ?.role;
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
        token.role = (user as unknown as Record<string, unknown>)
          .role as string;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        (session.user as unknown as Record<string, unknown>).role =
          token.role;
      }
      return session;
    },
  },
  providers: [],
};
