// Fails when a page of the static export loads more JavaScript than the
// budget. Run after `pnpm build`: `pnpm check:bundle`.
//
// Counts the uncompressed size of every script a page references, the way
// the browser has to parse it. Raise the budget only on purpose, after
// checking what made the page heavier (see docs/maintenance.md).
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const OUT_DIR = "out";
const BUDGET_KB = 800;

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return entry.name.endsWith(".html") ? [path] : [];
    }),
  );
  return nested.flat();
}

const sizes = new Map();
async function sizeOf(src) {
  if (!sizes.has(src)) {
    const path = join(OUT_DIR, src.replace(/^.*?\/_next\//, "_next/"));
    sizes.set(src, (await stat(path)).size);
  }
  return sizes.get(src);
}

async function pageWeight(file) {
  const html = await readFile(file, "utf8");
  const scripts = new Set(
    [...html.matchAll(/src="([^"]*\/_next\/static\/[^"]*\.js)"/g)].map(
      ([, src]) => src,
    ),
  );
  const bytes = await Promise.all([...scripts].map(sizeOf));
  return bytes.reduce((sum, size) => sum + size, 0) / 1024;
}

const pages = await Promise.all(
  (await htmlFiles(OUT_DIR)).map(async (file) => ({
    page: relative(OUT_DIR, file),
    kb: Math.round(await pageWeight(file)),
  })),
);
pages.sort((a, b) => b.kb - a.kb);

const heaviest = pages[0];
process.stdout.write(
  `Heaviest page: ${heaviest.page}, ${heaviest.kb} KB of JavaScript (budget ${BUDGET_KB} KB, ${pages.length} pages).\n`,
);
const over = pages.filter(({ kb }) => kb > BUDGET_KB);
if (over.length > 0) {
  for (const { page, kb } of over) console.error(`  ${page}: ${kb} KB`);
  console.error(`${over.length} pages are over the JavaScript budget.`);
  process.exit(1);
}
