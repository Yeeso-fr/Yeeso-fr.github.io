import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { readContent } from "@/infrastructure/shared/read-content";

const NoteSchema = z.object({ title: z.string(), content: z.string() });

function folderWith(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "content-"));
  for (const [name, source] of Object.entries(files)) {
    writeFileSync(join(dir, name), source);
  }
  return dir;
}

describe("readContent", () => {
  it("reads the frontmatter and body of each MDX file, ignoring other files", () => {
    const dir = folderWith({
      "note.mdx": "---\ntitle: Bonjour\n---\nCorps du texte\n",
      "readme.txt": "ignored",
    });

    expect(readContent(dir, NoteSchema)).toEqual([
      { title: "Bonjour", content: "Corps du texte\n" },
    ]);
  });

  it("names the file whose frontmatter is invalid", () => {
    const dir = folderWith({ "broken.mdx": "---\nauthor: x\n---\n" });

    expect(() => readContent(dir, NoteSchema)).toThrow(
      `Invalid frontmatter in ${join(dir, "broken.mdx")}`,
    );
  });

  it("returns nothing for a missing folder", () => {
    expect(readContent(join(tmpdir(), "missing-folder"), NoteSchema)).toEqual(
      [],
    );
  });
});
