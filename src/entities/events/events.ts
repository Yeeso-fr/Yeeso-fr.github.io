import { z } from "zod";

/**
 * Local Paris wall-clock date-time, as Meetup publishes it
 * (`YYYY-MM-DDTHH:mm:ss`, no offset): every Yeeso event is in France, and
 * the site displays the time as is.
 */
const ParisDateTimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);

export const MeetupEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.url(),
  startsAt: ParisDateTimeSchema,
  endsAt: ParisDateTimeSchema,
  description: z.string().optional(),
});

export type MeetupEvent = z.infer<typeof MeetupEventSchema>;

/** Details only found on the event's own Meetup page (schema.org JSON-LD). */
export const MeetupEventDetailsSchema = z.object({
  isOnline: z.boolean(),
  venue: z.string().optional(),
  city: z.string().optional(),
  imageUrl: z.url().optional(),
});

export type MeetupEventDetails = z.infer<typeof MeetupEventDetailsSchema>;

export const VideoSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.url(),
  publishedAt: z.iso.datetime({ offset: true }),
});

export type Video = z.infer<typeof VideoSchema>;
