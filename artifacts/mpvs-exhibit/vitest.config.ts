import path from "path";
import { defineConfig } from "vitest/config";

// Separate from vite.config.ts, which requires PORT/BASE_PATH from the workflow.
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
