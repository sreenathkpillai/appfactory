/**
 * Middleware Fragment — Auth Login
 *
 * This fragment is merged into the project's root middleware.ts
 * by the generation engine.
 *
 * It exports the NextAuth middleware using the edge-safe auth config.
 */

import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/admin/:path*",
    // The generation engine appends model-specific routes here
  ],
};
