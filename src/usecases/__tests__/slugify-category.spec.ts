import { describe, expect, it } from "vitest";
import { ARTICLE_CATEGORIES } from "@/entities/articles/articles";
import { slugifyCategory } from "@/usecases/slugifyCategory";

describe("slugifyCategory", () => {
  it("makes an ASCII URL segment from a French category", () => {
    expect(slugifyCategory("Nos rôles modèles")).toBe("nos-roles-modeles");
  });

  it("gives a valid slug for every category", () => {
    for (const category of ARTICLE_CATEGORIES) {
      expect(slugifyCategory(category)).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });
});
