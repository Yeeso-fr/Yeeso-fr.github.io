import { describe, expect, it } from "vitest";
import {
  ArticleSlugSchema,
  PageNumberSchema,
  PublicPathSchema,
  toParisDateTime,
} from "@/entities/shared/values";

describe("toParisDateTime", () => {
  it("gives the Paris wall-clock time, winter and summer", () => {
    expect(toParisDateTime(new Date("2027-01-15T17:45:00Z"))).toBe(
      "2027-01-15T18:45:00",
    );
    expect(toParisDateTime(new Date("2027-07-15T17:45:00Z"))).toBe(
      "2027-07-15T19:45:00",
    );
  });
});

describe("domain values", () => {
  it("accepts only lowercase words joined by single hyphens as slugs", () => {
    expect(ArticleSlugSchema.safeParse("nos-roles-modeles").success).toBe(true);
    for (const slug of ["Nos-roles", "nos--roles", "-nos", "nos roles"]) {
      expect(ArticleSlugSchema.safeParse(slug).success).toBe(false);
    }
  });

  it("accepts only paths served by the site", () => {
    expect(PublicPathSchema.safeParse("/img/a.webp").success).toBe(true);
    expect(PublicPathSchema.safeParse("img/a.webp").success).toBe(false);
  });

  it("reads a page number from a route segment, from 1", () => {
    expect(PageNumberSchema.parse("2")).toBe(2);
    for (const page of ["0", "-1", "1.5", "abc"]) {
      expect(PageNumberSchema.safeParse(page).success).toBe(false);
    }
  });
});
