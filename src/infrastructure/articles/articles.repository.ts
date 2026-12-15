import { ArticleSchema } from "@/entities/articles/articles";
import { readContent } from "@/infrastructure/shared/read-content";
import { readOncePerBuild } from "@/infrastructure/shared/read-once";

export const readArticles = readOncePerBuild(() =>
  readContent("articles", ArticleSchema),
);
