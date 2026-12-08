/** `text` cut to `maxLength` on a word boundary, with an ellipsis if cut. */
export function truncateOnWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).replace(/\s+\S*$/, "")}…`;
}

/** `[label](url)` → `label`. */
export const unlinkMarkdown = (text: string): string =>
  text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

/** Runs of spaces and line breaks become one space, trimmed at both ends. */
export const collapseWhitespace = (text: string): string =>
  text.replace(/\s+/g, " ").trim();
