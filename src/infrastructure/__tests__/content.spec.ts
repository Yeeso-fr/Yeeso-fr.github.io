import { describe, expect, it } from "vitest";
import { readArticles } from "@/infrastructure/articles/articles.repository";
import { readAuthors } from "@/infrastructure/authors/authors.repository";
import { readQaScores } from "@/infrastructure/qa-scores/qa-scores.repository";

// The real content of src/content: a contribution that breaks one of these
// rules would otherwise only fail at build time, or not at all.
describe("site content", () => {
  const articles = readArticles();
  const authorSlugs = new Set(readAuthors().map((author) => author.slug));

  it("has valid articles", () => {
    expect(articles.length).toBeGreaterThan(0);
  });

  it("gives each article a unique slug", () => {
    const slugs = articles.map((article) => article.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("credits each article to a known author", () => {
    const unknown = articles
      .filter((article) => !authorSlugs.has(article.author))
      .map((article) => `${article.slug} → ${article.author}`);
    expect(unknown).toEqual([]);
  });

  it("has valid quality scores", () => {
    expect(readQaScores()).toBeDefined();
  });
});
