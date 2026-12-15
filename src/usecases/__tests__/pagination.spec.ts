import { describe, expect, it } from "vitest";
import { visiblePages } from "@/usecases/pagination";

describe("visiblePages", () => {
  it("shows the first, the last and the neighbours of the current page", () => {
    expect(visiblePages(5, 10)).toEqual([1, 4, 5, 6, 10]);
  });

  it.each([
    1, 3,
  ])("does not repeat the first and last pages (current page %i of 3)", (current) => {
    expect(visiblePages(current, 3)).toEqual([1, 2, 3]);
  });
});
