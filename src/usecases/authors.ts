import type { Author } from "@/entities/authors/authors";
import { readAuthors } from "@/infrastructure/authors/authors.repository";

/** What the author use cases need from storage. */
export type AuthorSource = { readAuthors(): Author[] };

export function createAuthorUseCases(source: AuthorSource) {
  return { getAllAuthors: () => source.readAuthors() };
}

export const { getAllAuthors } = createAuthorUseCases({ readAuthors });

export type AuthorCredit = {
  name: string;
  slug?: string;
};

export function resolveAuthorCredit(
  value: string,
  authors: Author[],
): AuthorCredit {
  const author = authors.find((a) => a.slug === value);
  return author ? { name: author.name, slug: author.slug } : { name: value };
}
