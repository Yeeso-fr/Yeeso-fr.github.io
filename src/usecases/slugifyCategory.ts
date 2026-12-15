import type { Category } from "@/entities/articles/articles";
import type { CategorySlug } from "@/entities/shared/values";

/** ASCII-safe URL slug for a category (e.g. "Nos rôles modèles" -> "nos-roles-modeles").
 *
 * Kept in its own fs-free module (rather than alongside the rest of
 * usecases/articles.ts) so components that need it — like ArticleCard,
 * which can end up in a client bundle via ArticlesSearch — don't drag in
 * the article repository's `node:fs` read, which can't be bundled for the
 * browser.
 */
export function slugifyCategory(category: Category): CategorySlug {
  const slug = category
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  // Not parsed with CategorySlugSchema: this runs in the browser, which
  // would then download Zod. Every category gives a valid slug (tested).
  return slug as CategorySlug;
}
