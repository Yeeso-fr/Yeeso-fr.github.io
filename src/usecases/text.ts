/** `text` cut to `maxLength` on a word boundary, with an ellipsis if cut. */
export function truncateOnWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).replace(/\s+\S*$/, "")}…`;
}
