/**
 * Where the site is served, read once from the build environment:
 * - `PAGES_BASE_PATH`: sub-path under which GitHub Pages serves the site,
 *   empty at a domain root (as on yeeso.org);
 * - `PUBLIC_SITE_URL`: public address, used for absolute links (sitemap,
 *   feed, social previews).
 */

function readBasePath(value = ""): string {
  if (value !== "" && !/^\/.*[^/]$/.test(value)) {
    throw new Error(
      `PAGES_BASE_PATH must be empty or start with "/" without a trailing "/": "${value}"`,
    );
  }
  return value;
}

function readSiteUrl(value = "http://localhost:3000/"): string {
  if (!URL.canParse(value)) {
    throw new Error(`PUBLIC_SITE_URL is not a valid URL: "${value}"`);
  }
  return value.endsWith("/") ? value : `${value}/`;
}

export const basePath = readBasePath(process.env.PAGES_BASE_PATH);

/** Always ends with a `/`. */
export const siteUrl = readSiteUrl(process.env.PUBLIC_SITE_URL);

/** A path of the site, prefixed with the base path; other URLs unchanged. */
export const withBasePath = (src: string): string =>
  src.startsWith("/") ? `${basePath}${src}` : src;
