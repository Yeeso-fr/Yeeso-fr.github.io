import path from "node:path";
import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const dirname =
  typeof __dirname !== "undefined"
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    // `pnpm test:coverage`: the layers holding the logic must stay covered.
    // The UI is covered by component tests where it has behavior (forms,
    // dialogs, filters), and by Storybook and Playwright for the rest.
    coverage: {
      provider: "v8",
      include: ["src/{entities,usecases,infrastructure}/**/*.ts"],
      exclude: ["**/__tests__/**"],
      reporter: ["text-summary", "html"],
      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },
    },
    projects: [
      {
        resolve: {
          alias: {
            "@": path.resolve(dirname, "src"),
          },
        },
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/__tests__/**/*.spec.ts"],
        },
      },
      {
        resolve: {
          alias: {
            "@": path.resolve(dirname, "src"),
          },
        },
        test: {
          name: "component",
          environment: "jsdom",
          include: ["src/**/__tests__/**/*.test.tsx"],
          setupFiles: [path.resolve(dirname, "vitest.setup.ts")],
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, ".storybook") }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
