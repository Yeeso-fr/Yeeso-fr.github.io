import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MeetupEventSchema } from "@/entities/events/events";
import {
  readMeetupEventDetails,
  readMeetupEvents,
  readPlaylist,
  storeVideoPoster,
} from "@/infrastructure/events/events.repository";
import { storeRemoteImage } from "@/infrastructure/shared/remote-image";

vi.mock("@/infrastructure/shared/remote-image", () => ({
  storeRemoteImage: vi.fn(
    async (_urls: unknown, baseName: string) => `/generated/${baseName}.jpg`,
  ),
}));

const ical = [
  "BEGIN:VCALENDAR",
  "BEGIN:VEVENT",
  "UID:event_1@meetup.com",
  "DTSTART;TZID=Europe/Paris:20270215T184500",
  "DTEND;TZID=Europe/Paris:20270215T210000",
  "SUMMARY:IT Women Talks",
  "URL;VALUE=URI:https://www.meetup.com/yeeso-itwomen-network/events/42/",
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

const event = MeetupEventSchema.parse({
  id: "event_1@meetup.com",
  title: "IT Women Talks",
  url: "https://www.meetup.com/yeeso-itwomen-network/events/42/",
  startsAt: "2027-02-15T18:45:00",
  endsAt: "2027-02-15T21:00:00",
});

const eventPage = `<script type="application/ld+json">${JSON.stringify({
  "@type": "Event",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: "SFEIR",
    address: { addressLocality: "Lille" },
  },
  image: ["https://secure-content.meetupstatic.com/images/1/676x380.jpg"],
})}</script>`;

const serve = (body: string, status = 200) =>
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(body, { status })),
  );

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("readMeetupEvents", () => {
  it("reads the events of the Meetup feed", async () => {
    serve(ical);
    expect(await readMeetupEvents()).toEqual([event]);
  });

  it("returns no event when Meetup answers with an error", async () => {
    serve("", 503);
    expect(await readMeetupEvents()).toEqual([]);
  });

  it("returns no event when Meetup cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await readMeetupEvents()).toEqual([]);
  });
});

describe("readMeetupEventDetails", () => {
  it("reads the venue and stores the picture under the event id", async () => {
    serve(eventPage);

    expect(await readMeetupEventDetails(event)).toEqual({
      isOnline: false,
      venue: "SFEIR",
      city: "Lille",
      imageUrl: "https://secure-content.meetupstatic.com/images/1/676x380.jpg",
      image: "/generated/meetup-42.jpg",
    });
  });

  it("returns nothing when the event page has no event data", async () => {
    serve("<html></html>");
    expect(await readMeetupEventDetails(event)).toBeUndefined();
  });
});

describe("readPlaylist", () => {
  it("returns no video when YouTube cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await readPlaylist("PL123")).toEqual([]);
  });
});

describe("storeVideoPoster", () => {
  it("tries the sharpest thumbnails first", async () => {
    await storeVideoPoster({
      id: "abc",
      title: "Replay",
      url: "https://www.youtube.com/watch?v=abc",
      publishedAt: "2026-09-03T14:00:38+00:00",
    });

    const [urls] = vi.mocked(storeRemoteImage).mock.calls[0];
    expect(urls).toEqual([
      "https://i.ytimg.com/vi_webp/abc/maxresdefault.webp",
      "https://i.ytimg.com/vi/abc/maxresdefault.jpg",
      "https://i.ytimg.com/vi/abc/sddefault.jpg",
      "https://i.ytimg.com/vi/abc/hqdefault.jpg",
    ]);
  });
});
