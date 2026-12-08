import { describe, expect, it, vi } from "vitest";
import {
  type MeetupEvent,
  MeetupEventSchema,
  type Video,
} from "@/entities/events/events";
import {
  ParisDateTimeSchema,
  PublicPathSchema,
} from "@/entities/shared/values";
import {
  readMeetupEventDetails,
  readMeetupEvents,
  readReplays,
} from "@/infrastructure/events/events.repository";
import { getLatestReplays, getUpcomingEvents } from "@/usecases/events";

const at = (value: string) => ParisDateTimeSchema.parse(value);

vi.mock("@/infrastructure/events/events.repository", () => ({
  readMeetupEvents: vi.fn(),
  readMeetupEventDetails: vi.fn(),
  readReplays: vi.fn(),
  storeVideoThumbnail: vi.fn(async (video: Video) => `/thumb-${video.id}.jpg`),
  storeVideoPoster: vi.fn(async (video: Video) => `/poster-${video.id}.jpg`),
}));

const meetup = (id: string, title: string): MeetupEvent =>
  MeetupEventSchema.parse({
    id,
    title,
    url: `https://www.meetup.com/yeeso-itwomen-network/events/${id}/`,
    startsAt: "2027-01-10T18:30:00",
    endsAt: "2027-01-10T20:30:00",
  });

const video = (id: string, publishedAt: string): Video => ({
  id,
  title: id,
  url: `https://www.youtube.com/watch?v=${id}`,
  publishedAt,
});

describe("getUpcomingEvents", () => {
  it("adds the venue and the local picture from the event page", async () => {
    vi.mocked(readMeetupEvents).mockResolvedValue([
      meetup("1", "[LILLE] Talks"),
    ]);
    vi.mocked(readMeetupEventDetails).mockResolvedValue({
      isOnline: false,
      venue: "SFEIR",
      city: "Lille",
      imageUrl: "https://meetup/remote.jpg",
      image: PublicPathSchema.parse("/generated/meetup-1.jpg"),
    });

    const [event] = await getUpcomingEvents(at("2027-01-01T00:00:00"));

    expect(event).toMatchObject({
      tag: "Lille",
      title: "Talks",
      venue: "SFEIR",
      city: "Lille",
      image: PublicPathSchema.parse("/generated/meetup-1.jpg"),
    });
    expect(event).not.toHaveProperty("imageUrl");
  });

  it("shows a [VISIO] event as online, even when Meetup lists a venue", async () => {
    vi.mocked(readMeetupEvents).mockResolvedValue([
      meetup("2", "[VISIO] Atelier"),
    ]);
    vi.mocked(readMeetupEventDetails).mockResolvedValue({
      isOnline: false,
      venue: "Ancienne salle",
      city: "Paris",
    });

    const [event] = await getUpcomingEvents(at("2027-01-01T00:00:00"));

    expect(event).toMatchObject({
      isOnline: true,
      venue: undefined,
      city: undefined,
    });
  });

  it("keeps an event whose page could not be read", async () => {
    vi.mocked(readMeetupEvents).mockResolvedValue([meetup("3", "Talks")]);
    vi.mocked(readMeetupEventDetails).mockResolvedValue(undefined);

    expect(await getUpcomingEvents(at("2027-01-01T00:00:00"))).toHaveLength(1);
  });
});

describe("getLatestReplays", () => {
  it("keeps the most recent videos, with a poster for the first one only", async () => {
    vi.mocked(readReplays).mockResolvedValue([
      video("old", "2026-01-01T00:00:00+00:00"),
      video("new", "2026-09-01T00:00:00+00:00"),
      video("mid", "2026-05-01T00:00:00+00:00"),
    ]);

    const replays = await getLatestReplays(2);

    expect(replays.map((replay) => replay.id)).toEqual(["new", "mid"]);
    expect(replays.map((replay) => replay.poster)).toEqual([
      "/poster-new.jpg",
      undefined,
    ]);
    expect(replays[1].thumbnail).toBe("/thumb-mid.jpg");
  });
});
