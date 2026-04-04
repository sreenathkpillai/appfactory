import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@/": resolve(__dirname, "src") + "/",
      "@features/": resolve(__dirname, "../features") + "/",
      // Redirect feature imports to harness node_modules
      "class-variance-authority": resolve(__dirname, "node_modules/class-variance-authority"),
      "clsx": resolve(__dirname, "node_modules/clsx"),
      "tailwind-merge": resolve(__dirname, "node_modules/tailwind-merge"),
      "lucide-react": resolve(__dirname, "node_modules/lucide-react"),
      "framer-motion": resolve(__dirname, "node_modules/framer-motion"),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      allow: [resolve(__dirname, "..")],
    },
  },
});
