import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    // src/catalog.ts holds each developer's own price IDs, so tests use a fixed catalog.
    alias: [{ find: /^@\/catalog$/, replacement: new URL("./src/test/catalog.ts", import.meta.url).pathname }],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    env: {
      SKIP_ENV_VALIDATION: "1",
      NEXT_PUBLIC_PADDLE_ENV: "sandbox",
    },
  },
});
