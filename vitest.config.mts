import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    // The real catalog is gitignored and seeded per Paddle account, so tests use a fixed one.
    alias: [{ find: /^@\/catalog\/catalog\.json$/, replacement: new URL("./src/test/catalog.json", import.meta.url).pathname }],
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
