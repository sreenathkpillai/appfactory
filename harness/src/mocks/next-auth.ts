// Mock next-auth/react for Vite harness
export function signIn(_provider: string, _options?: Record<string, unknown>) {
  console.log("[mock] signIn called");
  return Promise.resolve({ error: null, ok: true });
}

export function signOut(_options?: Record<string, unknown>) {
  console.log("[mock] signOut called");
}

export function useSession() {
  return {
    data: { user: { name: "Demo User", email: "demo@example.com" } },
    status: "authenticated" as const,
  };
}
