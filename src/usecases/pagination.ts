/**
 * Page numbers to show in a pagination bar: the first, the last and the
 * neighbours of the current page, in order (gaps become an ellipsis).
 */
export function visiblePages(
  currentPage: number,
  totalPages: number,
): number[] {
  const neighbours = [currentPage - 1, currentPage, currentPage + 1].filter(
    (page) => page > 1 && page < totalPages,
  );
  return [...new Set([1, ...neighbours, totalPages])];
}
