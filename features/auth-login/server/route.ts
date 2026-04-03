import { handlers } from "@/lib/auth";

/**
 * NextAuth API route handler.
 *
 * Place at: src/app/api/auth/[...nextauth]/route.ts
 *
 * Exports GET and POST handlers for NextAuth's
 * sign-in, sign-out, callback, and session endpoints.
 */
export const { GET, POST } = handlers;
