import { describe, expect, it } from "vitest";
import {
  ArticleSlugSchema,
  PageNumberSchema,
  PublicPathSchema,
  toParisDateTime,
} from "@/entities/shared/values";

describe("toParisDateTime", () => {
  it.each([
    ["winter (UTC+1)", "2027-01-15T17:45:00Z", "2027-01-15T18:45:00"],
    ["summer (UTC+2)", "2027-07-15T17:45:00Z", "2027-07-15T19:45:00"],
  ])("gives the Paris wall-clock time in %s", (_, instant, paris) => {
    expect(toParisDateTime(new Date(instant))).toBe(paris);
  });
});

describe("domain values", () => {
  it("accepts lowercase words joined by hyphens as a slug", () => {
    expect(ArticleSlugSchema.safeParse("nos-roles-modeles").success).toBe(true);
  });

  it.each([
    "Nos-roles",
    "nos--roles",
    "-nos",
    "nos roles",
  ])("rejects the slug %j", (slug) => {
    expect(ArticleSlugSchema.safeParse(slug).success).toBe(false);
  });

  it("accepts a path served by the site", () => {
    expect(PublicPathSchema.safeParse("/img/a.webp").success).toBe(true);
  });

  it("rejects a relative path", () => {
    expect(PublicPathSchema.safeParse("img/a.webp").success).toBe(false);
  });

  it("reads a page number from a route segment", () => {
    expect(PageNumberSchema.parse("2")).toBe(2);
  });

  it.each(["0", "-1", "1.5", "abc"])("rejects the page number %j", (page) => {
    expect(PageNumberSchema.safeParse(page).success).toBe(false);
  });
});
