import { afterEach, describe, expect, it, vi } from "vitest";
import { readOncePerBuild } from "@/infrastructure/shared/read-once";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("readOncePerBuild", () => {
  it("reads only once during a production build", () => {
    vi.stubEnv("NODE_ENV", "production");
    const read = vi.fn(() => ["article"]);
    const readArticles = readOncePerBuild(read);

    readArticles();
    readArticles();

    expect(read).toHaveBeenCalledTimes(1);
  });

  it("gives the same content on every call", () => {
    vi.stubEnv("NODE_ENV", "production");
    const readArticles = readOncePerBuild(() => ["article"]);

    readArticles();

    expect(readArticles()).toEqual(["article"]);
  });

  it("reads again on every call in development, to show edits", () => {
    vi.stubEnv("NODE_ENV", "development");
    const read = vi.fn(() => ["article"]);
    const readArticles = readOncePerBuild(read);

    readArticles();
    readArticles();

    expect(read).toHaveBeenCalledTimes(2);
  });
});
