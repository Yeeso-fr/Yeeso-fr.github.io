import Link from "next/link";
import { visiblePages } from "@/usecases/pagination";
import "./Pagination.css";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  basePath: string; // ex: "/articles/page"
  indexHref: string; // ex: "/articles" - href used for page 1
};

type PageLinkProps = {
  page: number;
  previousPage?: number;
  currentPage: number;
  href: string;
};

const PageItem = ({ page, previousPage, currentPage, href }: PageLinkProps) => (
  <li className="pagination__item">
    {previousPage !== undefined && page - previousPage > 1 && (
      <span className="pagination-ellipsis" aria-hidden="true">
        …
      </span>
    )}
    {page === currentPage ? (
      <span aria-current="page">{page}</span>
    ) : (
      <Link
        className="pagination__item-link"
        href={href}
        aria-label={`Aller à la page ${page}`}
      >
        {page}
      </Link>
    )}
  </li>
);

const StepLink = ({
  href,
  direction,
}: {
  href: string;
  direction: "prev" | "next";
}) => (
  <li className="pagination__item">
    <Link
      className="pagination__item-link"
      href={href}
      rel={direction}
      aria-label={direction === "prev" ? "Page précédente" : "Page suivante"}
    >
      {direction === "prev" ? (
        <>
          <span aria-hidden="true">←</span>
          <span className="sr-only">Précédent</span>
        </>
      ) : (
        <>
          <span className="sr-only">Suivant</span>
          <span aria-hidden="true">→</span>
        </>
      )}
    </Link>
  </li>
);

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  indexHref,
}: PaginationProps) {
  if (totalPages <= 1) return null;
  const hrefForPage = (page: number) =>
    page === 1 ? indexHref : `${basePath}/${page}`;
  const pages = visiblePages(currentPage, totalPages);

  return (
    <nav aria-label="Pagination">
      <ul className="pagination">
        {currentPage > 1 && (
          <StepLink href={hrefForPage(currentPage - 1)} direction="prev" />
        )}
        {pages.map((page, index) => (
          <PageItem
            key={page}
            page={page}
            previousPage={pages[index - 1]}
            currentPage={currentPage}
            href={hrefForPage(page)}
          />
        ))}
        {currentPage < totalPages && (
          <StepLink href={hrefForPage(currentPage + 1)} direction="next" />
        )}
      </ul>
    </nav>
  );
}
