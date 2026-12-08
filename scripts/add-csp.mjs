// Adds a Content-Security-Policy to every page of the static export.
// Run by `pnpm build`, after `next build`.
//
// GitHub Pages cannot send HTTP headers, so the policy is a <meta> tag,
// first in <head>. A static export has no per-request nonce either: each
// page allows its own inline scripts (theme, font and Next.js payload) by
// their SHA-256 hash, and no other inline script can run. A script injected
// through content (XSS) is therefore blocked.
//
// Add an origin below only when the site really loads something from it.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const OUT_DIR = "out";

const policy = (scriptHashes) =>
  [
    "default-src 'self'",
    // Mentorat booking widget (Huoltu): its script, then its iframe.
    `script-src 'self' https://app.huoltu.com ${scriptHashes.join(" ")}`,
    // React and the components set inline styles (CSS custom properties).
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self'",
    // Contact form (Web3Forms).
    "connect-src 'self' https://api.web3forms.com",
    // Replay player (YouTube, without tracking cookies) and Mentorat widget.
    "frame-src https://www.youtube-nocookie.com https://app.huoltu.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");

/** Inline scripts the browser runs; JSON-LD and other data blocks are not
 *  run, so CSP does not apply to them. */
const INLINE_SCRIPT =
  /<script(?![^>]*\ssrc=)(?![^>]*\stype="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g;

const sha256 = (text) =>
  `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;

export function withCsp(html) {
  if (html.includes('http-equiv="Content-Security-Policy"')) return html;
  const hashes = [
    ...new Set(
      [...html.matchAll(INLINE_SCRIPT)].map(([, code]) => sha256(code)),
    ),
  ];
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(hashes)}"/>`;
  return html.replace(/<head>/, `<head>${meta}`);
}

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

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = await htmlFiles(OUT_DIR);
  await Promise.all(
    files.map(async (file) =>
      writeFile(file, withCsp(await readFile(file, "utf8"))),
    ),
  );
  process.stdout.write(
    `Content-Security-Policy added to ${files.length} pages.\n`,
  );
}
