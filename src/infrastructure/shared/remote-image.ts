import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type PublicPath, PublicPathSchema } from "@/entities/shared/values";

/**
 * Served at `/generated/…` and git-ignored. Pages are prerendered before
 * `next build` copies `public/` into `out/`, so files written while rendering
 * ship with the static export (checked from a clean `public/generated/`).
 */
const GENERATED_DIR = join(process.cwd(), "public", "generated");

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const publicPath = (fileName: string) =>
  PublicPathSchema.parse(`/generated/${fileName}`);

/**
 * Downloads a third-party image (YouTube thumbnail, Meetup visual) once, at
 * build time, so visitors load it from our own domain: no request — and no
 * IP address — sent to Google or Meetup before they choose to play or open
 * anything.
 *
 * `urls` are tried in order (best quality first): the first one answering
 * with an image is stored as `<baseName>.<ext>`, the extension following its
 * content type. Returns the public path, or undefined if none worked.
 */
export async function storeRemoteImage(
  urls: string | string[],
  baseName: string,
  dir = GENERATED_DIR,
): Promise<PublicPath | undefined> {
  const fileName =
    findStored(baseName, dir) ??
    (await downloadFirst([urls].flat(), baseName, dir));
  return fileName ? publicPath(fileName) : undefined;
}

/** Name of an image already stored for `baseName`, from an earlier build. */
function findStored(baseName: string, dir: string): string | undefined {
  return Object.values(EXTENSIONS)
    .map((ext) => `${baseName}.${ext}`)
    .find((fileName) => existsSync(join(dir, fileName)));
}

async function downloadFirst(
  urls: string[],
  baseName: string,
  dir: string,
): Promise<string | undefined> {
  for (const url of urls) {
    const fileName = await download(url, baseName, dir);
    if (fileName) return fileName;
  }
  console.warn(`[images] no image stored for ${baseName}`);
  return undefined;
}

/** A CDN may answer 200 with an HTML challenge page: keep images only. */
const imageExtension = (response: Response) =>
  response.ok
    ? EXTENSIONS[response.headers.get("content-type") ?? ""]
    : undefined;

/** Stores the image at `url`; undefined if it does not answer with one. */
async function download(
  url: string,
  baseName: string,
  dir: string,
): Promise<string | undefined> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    const ext = imageExtension(response);
    if (!ext) return undefined;
    const fileName = `${baseName}.${ext}`;
    await mkdir(dir, { recursive: true });
    await writeFile(
      join(dir, fileName),
      Buffer.from(await response.arrayBuffer()),
    );
    return fileName;
  } catch (error) {
    console.warn(`[images] could not download ${url}`, error);
    return undefined;
  }
}
