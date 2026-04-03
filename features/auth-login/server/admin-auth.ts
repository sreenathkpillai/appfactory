import { auth } from "@/lib/auth";

/**
 * Role-based access control helper.
 *
 * Usage in server components or API routes:
 *   const session = await requireAdmin();
 *   // If we get here, user is ADMIN
 *
 * Throws a redirect to /dashboard if user is not ADMIN.
 */
export async function requireAdmin() {
  const session = await auth();

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const role = (session.user as unknown as Record<string, unknown>).role;

  if (role !== "ADMIN") {
    throw new Error("Forbidden: Admin access required");
  }

  return session;
}

export async function requireAuth() {
  const session = await auth();

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  return session;
}
