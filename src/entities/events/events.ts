import { z } from "zod";
import { ParisDateTimeSchema } from "../shared/values";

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
