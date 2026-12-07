import type { DirectoryEntry } from "@/entities/directory/directory";
import { readDirectoryEntries } from "@/infrastructure/directory/directory.repository";

export * from "./directory-filters";

/** Every published profile (build time). */
export function getDirectory(): Promise<DirectoryEntry[]> {
  return readDirectoryEntries();
}
