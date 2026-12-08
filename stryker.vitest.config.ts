import path from "node:path";
import { defineConfig } from "vitest/config";

// Unit tests only: what `pnpm test:mutation` mutates (entities, use cases,
// infrastructure) is tested there. Component and Storybook tests are not
// run for each mutant.
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "node",
    include: ["src/**/__tests__/**/*.spec.ts"],
    exclude: ["src/__tests__/architecture.spec.ts"],
  },
});
