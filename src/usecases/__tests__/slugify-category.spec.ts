import { describe, expect, it } from "vitest";
import { slugifyCategory } from "@/usecases/slugifyCategory";

describe("slugifyCategory", () => {
  it("makes an ASCII URL segment from a French category", () => {
    expect(slugifyCategory("Nos rôles modèles")).toBe("nos-roles-modeles");
  });

  it("collapses punctuation and trims separators", () => {
    expect(slugifyCategory("  Tech & Société !  ")).toBe("tech-societe");
  });
});
