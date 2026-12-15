import { z } from "zod";
import {
  ArticleSlugSchema,
  AuthorSlugSchema,
  ImageSourceSchema,
  IsoDateSchema,
} from "../shared/values";

/** Categories of the blog. Add one here before using it in an article. */
export const ARTICLE_CATEGORIES = ["Nos rôles modèles"] as const;
export const CategorySchema = z.enum(ARTICLE_CATEGORIES);
export type Category = z.infer<typeof CategorySchema>;

export const ArticleSchema = z.object({
  title: z.string(),
  slug: ArticleSlugSchema,
  author: AuthorSlugSchema,
  /** Slug of a known author, or the name of a guest co-author. */
  coAuthor: z.string().optional(),
  publishedAt: IsoDateSchema,
  categories: z.array(CategorySchema).nonempty(),
  coverImage: z
    .object({
      src: ImageSourceSchema,
      alt: z.string(),
    })
    .optional(),
  content: z.string(),
});

export type Article = z.infer<typeof ArticleSchema>;
