import { compareDesc } from "date-fns";
import {
  ARTICLE_CATEGORIES,
  type Article,
  type Category,
} from "@/entities/articles/articles";
import {
  type CategorySlug,
  FIRST_PAGE,
  type PageNumber,
} from "@/entities/shared/values";
import { readArticles } from "@/infrastructure/articles/articles.repository";

// Re-exported for existing importers — see slugifyCategory.ts for why the
// implementation itself lives in its own fs-free module.
export { slugifyCategory } from "@/usecases/slugifyCategory";

import { slugifyCategory } from "@/usecases/slugifyCategory";
import {
  collapseWhitespace,
  truncateOnWord,
  unlinkMarkdown,
} from "@/usecases/text";

const ARTICLES_PER_PAGE = 6;
const WORDS_PER_MINUTE = 200;

/** What the article use cases need from storage. */
export type ArticleSource = { readArticles(): Article[] };

function sortByMostRecent(articles: Article[]) {
  return [...articles].sort((a, b) =>
    compareDesc(new Date(a.publishedAt), new Date(b.publishedAt)),
  );
}

function suggestionAmong(
  [latest, previous]: Article[],
  currentSlug: string,
): { article: Article; isLatest: boolean } | undefined {
  if (!latest) return undefined;
  if (latest.slug !== currentSlug) return { article: latest, isLatest: true };
  return previous ? { article: previous, isLatest: false } : undefined;
}

export function createArticleUseCases(source: ArticleSource) {
  function getAllArticles() {
    return source.readArticles();
  }

  function getLastArticles(limit: number) {
    return sortByMostRecent(source.readArticles()).slice(0, limit);
  }

  /**
   * The article to suggest at the end of `currentSlug`: the most recent one,
   * or — when the reader is already on it — the one published just before.
   * `isLatest` tells which case applies, so the call to action can be worded
   * accordingly. Undefined when there is no other article to suggest.
   */
  function getSuggestedArticle(
    currentSlug: string,
  ): { article: Article; isLatest: boolean } | undefined {
    return suggestionAmong(
      sortByMostRecent(source.readArticles()),
      currentSlug,
    );
  }

  function getPaginatedArticles(page: PageNumber) {
    const sorted = sortByMostRecent(source.readArticles());
    const totalPages = Math.ceil(sorted.length / ARTICLES_PER_PAGE);
    const currentPage = Math.min(page, Math.max(totalPages, 1));
    const start = (currentPage - 1) * ARTICLES_PER_PAGE;
    const end = start + ARTICLES_PER_PAGE;
    return { articles: sorted.slice(start, end), totalPages, currentPage };
  }

  /** Slugs of the categories that have at least one article. */
  function getUsedCategorySlugs(): CategorySlug[] {
    const used = new Set(
      source.readArticles().flatMap((article) => article.categories),
    );
    return ARTICLE_CATEGORIES.filter((category) => used.has(category)).map(
      slugifyCategory,
    );
  }

  /** The category behind a URL slug, with its articles; undefined if empty. */
  function getCategoryBySlug(
    slug: string,
  ): { category: Category; articles: Article[] } | undefined {
    const category = ARTICLE_CATEGORIES.find(
      (candidate) => slugifyCategory(candidate) === slug,
    );
    if (!category) return undefined;
    const articles = source
      .readArticles()
      .filter((article) => article.categories.includes(category));
    return articles.length > 0 ? { category, articles } : undefined;
  }

  function getTotalArticlePages() {
    return getPaginatedArticles(FIRST_PAGE).totalPages;
  }

  return {
    getAllArticles,
    getLastArticles,
    getSuggestedArticle,
    getPaginatedArticles,
    getUsedCategorySlugs,
    getCategoryBySlug,
    getTotalArticlePages,
  };
}

export const {
  getAllArticles,
  getLastArticles,
  getSuggestedArticle,
  getPaginatedArticles,
  getUsedCategorySlugs,
  getCategoryBySlug,
  getTotalArticlePages,
} = createArticleUseCases({ readArticles });

function stripMarkdown(content: string): string {
  const withoutBlocks = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ");
  return collapseWhitespace(
    unlinkMarkdown(withoutBlocks).replace(/[#>*_`~-]/g, " "),
  );
}

export function getReadingTime(content: string): number {
  const wordCount = stripMarkdown(content).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}

const EXCERPT_LENGTH = 155;

/** Plain-text excerpt for meta descriptions, truncated on a word boundary. */
export function getExcerpt(
  content: string,
  maxLength = EXCERPT_LENGTH,
): string {
  return truncateOnWord(stripMarkdown(content), maxLength);
}
