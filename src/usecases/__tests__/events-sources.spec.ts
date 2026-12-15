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
import { createEventUseCases, type EventSource } from "@/usecases/events";

const at = (value: string) => ParisDateTimeSchema.parse(value);

const source = {
  readMeetupEvents: vi.fn<EventSource["readMeetupEvents"]>(),
  readMeetupEventDetails: vi.fn<EventSource["readMeetupEventDetails"]>(),
  readPlaylist: vi.fn<EventSource["readPlaylist"]>(),
  storeVideoThumbnail: async (video: Video) =>
    PublicPathSchema.parse(`/thumb-${video.id}.jpg`),
  storeVideoPoster: async (video: Video) =>
    PublicPathSchema.parse(`/poster-${video.id}.jpg`),
};
const { getUpcomingEvents, getPlaylistVideos } = createEventUseCases(source);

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
    source.readMeetupEvents.mockResolvedValue([meetup("1", "[LILLE] Talks")]);
    source.readMeetupEventDetails.mockResolvedValue({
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
  });

  it("does not pass the remote picture URL on to the page", async () => {
    source.readMeetupEvents.mockResolvedValue([meetup("1", "Talks")]);
    source.readMeetupEventDetails.mockResolvedValue({
      isOnline: false,
      imageUrl: "https://meetup/remote.jpg",
    });

    const [event] = await getUpcomingEvents(at("2027-01-01T00:00:00"));

    expect(event).not.toHaveProperty("imageUrl");
  });

  it("shows a [VISIO] event as online, even when Meetup lists a venue", async () => {
    source.readMeetupEvents.mockResolvedValue([meetup("2", "[VISIO] Atelier")]);
    source.readMeetupEventDetails.mockResolvedValue({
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
    source.readMeetupEvents.mockResolvedValue([meetup("3", "Talks")]);
    source.readMeetupEventDetails.mockResolvedValue(undefined);

    expect(await getUpcomingEvents(at("2027-01-01T00:00:00"))).toHaveLength(1);
  });
});

describe("getPlaylistVideos", () => {
  it("keeps the most recent videos, with a poster for the first one only", async () => {
    source.readPlaylist.mockResolvedValue([
      video("old", "2026-01-01T00:00:00+00:00"),
      video("new", "2026-09-01T00:00:00+00:00"),
      video("mid", "2026-05-01T00:00:00+00:00"),
    ]);

    const replays = await getPlaylistVideos("PL123", 2);

    expect(
      replays.map(({ id, poster, thumbnail }) => ({ id, poster, thumbnail })),
    ).toEqual([
      { id: "new", poster: "/poster-new.jpg", thumbnail: "/thumb-new.jpg" },
      { id: "mid", poster: undefined, thumbnail: "/thumb-mid.jpg" },
    ]);
  });
});
