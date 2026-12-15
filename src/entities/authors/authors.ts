import { z } from "zod";
import { AuthorSlugSchema, ImageSourceSchema } from "../shared/values";

export const AuthorSchema = z.object({
  name: z.string(),
  slug: AuthorSlugSchema,
  avatar: ImageSourceSchema,
  isOrganization: z.boolean().optional(),
  pronouns: z.string().optional(),
  website: z.url().optional(),
  bluesky: z.url().optional(),
  mastodon: z.url().optional(),
  github: z.url().optional(),
  linkedin: z.url().optional(),
  medium: z.url().optional(),
  devto: z.url().optional(),
  codepen: z.url().optional(),
  content: z.string(),
});

export type Author = z.infer<typeof AuthorSchema>;
