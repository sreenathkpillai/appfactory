// Mock next/navigation for Vite harness
export function useRouter() {
  return {
    push: (path: string) => {
      console.log("[mock] router.push:", path);
    },
    refresh: () => {},
    back: () => {},
    replace: (path: string) => {
      console.log("[mock] router.replace:", path);
    },
  };
}

export function usePathname() {
  return "/dashboard";
}

export function useSearchParams() {
  return new URLSearchParams();
}
