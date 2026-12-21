import { defineConfig } from "vitest/config";

// Standalone on purpose: Vitest would otherwise pick the library build up.
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    hookTimeout: 30_000,
    testTimeout: 20_000
  }
});
