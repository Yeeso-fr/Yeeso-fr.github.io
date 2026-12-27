import { z } from "zod";

/**
 * Domain values shared by the entities. Each one is a branded type: a
 * string or number checked once by its schema (when content or a feed is
 * read), that TypeScript then keeps apart from any other string or number.
 */

/** Lowercase words joined by hyphens: `nos-roles-modeles`. */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const ArticleSlugSchema = z.string().regex(SLUG).brand<"ArticleSlug">();
export type ArticleSlug = z.infer<typeof ArticleSlugSchema>;

export const AuthorSlugSchema = z.string().regex(SLUG).brand<"AuthorSlug">();
export type AuthorSlug = z.infer<typeof AuthorSlugSchema>;

export const CategorySlugSchema = z
  .string()
  .regex(SLUG)
  .brand<"CategorySlug">();
export type CategorySlug = z.infer<typeof CategorySlugSchema>;

/**
 * File name of a directory profile, without extension. Looser than the
 * other slugs: the directory repository already names its files.
 */
export const DirectorySlugSchema = z
  .string()
  .regex(/^[a-z0-9-]+$/)
  .brand<"DirectorySlug">();
export type DirectorySlug = z.infer<typeof DirectorySlugSchema>;

/** Path of a file served by the site itself: `/img/photo.webp`. */
export const PublicPathSchema = z
  .string()
  .startsWith("/")
  .brand<"PublicPath">();
export type PublicPath = z.infer<typeof PublicPathSchema>;

/** An image either served by the site or hosted elsewhere. */
export const ImageSourceSchema = z.union([z.url(), PublicPathSchema]);
export type ImageSource = z.infer<typeof ImageSourceSchema>;

/** Calendar date: `2026-12-08`. */
export const IsoDateSchema = z.iso.date().brand<"IsoDate">();
export type IsoDate = z.infer<typeof IsoDateSchema>;

/**
 * Local Paris wall-clock date-time, as Meetup publishes it
 * (`YYYY-MM-DDTHH:mm:ss`, no offset): every Yeeso event is in France, and
 * the site displays the time as is. Two values compare in time order as
 * plain strings.
 */
export const ParisDateTimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)
  .brand<"ParisDateTime">();
export type ParisDateTime = z.infer<typeof ParisDateTimeSchema>;

/** The Paris wall-clock time of an instant. */
export function toParisDateTime(instant: Date): ParisDateTime {
  return ParisDateTimeSchema.parse(
    instant
      .toLocaleString("sv-SE", { timeZone: "Europe/Paris" })
      .replace(" ", "T"),
  );
}

/** Number of a page in a paginated list, from 1. Accepts a route segment. */
export const PageNumberSchema = z.coerce
  .number()
  .int()
  .positive()
  .brand<"PageNumber">();
export type PageNumber = z.infer<typeof PageNumberSchema>;

export const FIRST_PAGE = PageNumberSchema.parse(1);
