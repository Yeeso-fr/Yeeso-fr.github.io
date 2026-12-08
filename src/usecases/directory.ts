import type { DirectoryEntry } from "@/entities/directory/directory";
import { readDirectoryEntries } from "@/infrastructure/directory/directory.repository";

export * from "./directory-filters";

/** What the directory use case needs from storage. */
export type DirectorySource = {
  readDirectoryEntries(): Promise<DirectoryEntry[]>;
};

export function createDirectoryUseCases(source: DirectorySource) {
  /** Every published profile (build time). */
  return { getDirectory: () => source.readDirectoryEntries() };
}

export const { getDirectory } = createDirectoryUseCases({
  readDirectoryEntries: () => readDirectoryEntries(),
});
