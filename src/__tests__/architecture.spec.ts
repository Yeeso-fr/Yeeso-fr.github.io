import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const SRC = new URL("../../src", import.meta.url).pathname;

type Layer =
  | "config"
  | "entities"
  | "infrastructure"
  | "usecases"
  | "ui-kit"
  | "app";

// ──────────────────────────────────────────────────────────
// Allowed dependencies (each layer may only depend on the layers below it).
// Anything not listed is forbidden. `config` holds plain constants and is
// importable by every layer except `entities`, which stays pure.
// ──────────────────────────────────────────────────────────
const RULES: Record<Layer, { internal: Layer[]; external: string[] | "any" }> =
  {
    config: { internal: ["config"], external: [] },
    entities: { internal: ["entities"], external: ["zod"] },
    infrastructure: {
      internal: ["infrastructure", "entities", "config"],
      external: "any",
    },
    usecases: {
      internal: ["usecases", "infrastructure", "entities", "config"],
      external: "any",
    },
    "ui-kit": {
      internal: ["ui-kit", "usecases", "entities", "config"],
      external: "any",
    },
    app: {
      internal: ["app", "ui-kit", "usecases", "entities", "config"],
      external: "any",
    },
  };

const LAYERS = Object.keys(RULES) as Layer[];

/**
 * Every module specifier of a file: static imports and re-exports (on one
 * line or several) and dynamic `import()` calls. Parsed with the TypeScript
 * compiler rather than a regex, which missed multi-line imports.
 */
function extractImports(fileName: string, source: string): string[] {
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest);
  const specifiers: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifiers.push(node.moduleSpecifier.text);
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      specifiers.push(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return specifiers;
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "__tests__" ? [] : sourceFiles(path);
    }
    return [".ts", ".tsx"].includes(extname(entry.name)) ? [path] : [];
  });
}

/** Layer of an internal import (`@/…` or relative), undefined for a package. */
function targetLayer(file: string, specifier: string): Layer | undefined {
  const target = specifier.startsWith("@/")
    ? join(SRC, specifier.slice(2))
    : specifier.startsWith(".")
      ? resolve(dirname(file), specifier)
      : undefined;
  if (!target) return undefined;
  return relative(SRC, target).split(sep)[0] as Layer;
}

const isPackage = (specifier: string) =>
  !specifier.startsWith("@/") &&
  !specifier.startsWith(".") &&
  !specifier.startsWith("node:");

const isAllowedPackage = (allowed: string[], specifier: string) =>
  allowed.some((pkg) => specifier === pkg || specifier.startsWith(`${pkg}/`));

function violations(layer: Layer) {
  const rule = RULES[layer];
  return sourceFiles(join(SRC, layer)).flatMap((file) =>
    extractImports(file, readFileSync(file, "utf8"))
      .filter((specifier) => {
        const target = targetLayer(file, specifier);
        if (target) return !rule.internal.includes(target);
        return (
          rule.external !== "any" &&
          isPackage(specifier) &&
          !isAllowedPackage(rule.external, specifier)
        );
      })
      .map((specifier) => `${relative(SRC, file)} → ${specifier}`),
  );
}

describe("extractImports", () => {
  it("reads imports written on several lines", () => {
    const source = `import {\n  a,\n  b,\n} from "@/infrastructure/x";\nexport { c } from "./y";`;
    expect(extractImports("file.ts", source)).toEqual([
      "@/infrastructure/x",
      "./y",
    ]);
  });

  it("reads dynamic imports", () => {
    expect(extractImports("file.ts", `await import("@/app/page");`)).toEqual([
      "@/app/page",
    ]);
  });
});

describe.each(LAYERS)("%s layer", (layer) => {
  it("only imports the layers and packages it is allowed to", () => {
    expect(violations(layer)).toEqual([]);
  });
});
