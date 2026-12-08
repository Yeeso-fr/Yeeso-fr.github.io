import { AuthorSchema } from "@/entities/authors/authors";
import { readContent } from "@/infrastructure/shared/read-content";
import { readOncePerBuild } from "@/infrastructure/shared/read-once";

export const readAuthors = readOncePerBuild(() =>
  readContent("authors", AuthorSchema),
);
