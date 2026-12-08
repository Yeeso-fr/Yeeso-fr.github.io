import { describe, expect, it } from "vitest";
import type { Author } from "@/entities/authors/authors";
import { resolveAuthorCredit } from "@/usecases/authors";

const houleymatou = {
  name: "Houleymatou Baldé",
  slug: "houleymatou-balde",
} as Author;

describe("resolveAuthorCredit", () => {
  it("links a known author to her page", () => {
    expect(resolveAuthorCredit("houleymatou-balde", [houleymatou])).toEqual({
      name: "Houleymatou Baldé",
      slug: "houleymatou-balde",
    });
  });

  it("credits an unknown co-author by name only", () => {
    expect(resolveAuthorCredit("Ada Lovelace", [houleymatou])).toEqual({
      name: "Ada Lovelace",
    });
  });
});
