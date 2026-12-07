import { describe, expect, it } from "vitest";
import { parseMeetupEventPage } from "@/infrastructure/events/meetup-page";

const page = (event: object) =>
  `<html><head><script type="application/ld+json">{"@type":"Organization"}</script><script type="application/ld+json">${JSON.stringify(event)}</script></head></html>`;

const offline = page({
  "@type": "Event",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: "SFEIR Lille",
    address: { addressLocality: "Lille" },
  },
  image: [
    "https://secure-content.meetupstatic.com/images/1/676x676.jpg",
    "https://secure-content.meetupstatic.com/images/1/676x380.jpg",
  ],
});

const online = page({
  "@type": "Event",
  eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
  location: { "@type": "VirtualLocation", url: "https://example.org" },
});

describe("parseMeetupEventPage", () => {
  it("reads venue and city of an in-person event", () => {
    expect(parseMeetupEventPage(offline)).toMatchObject({
      isOnline: false,
      venue: "SFEIR Lille",
      city: "Lille",
    });
  });

  it("prefers the 16:9 crop of the event picture", () => {
    expect(parseMeetupEventPage(offline)?.imageUrl).toBe(
      "https://secure-content.meetupstatic.com/images/1/676x380.jpg",
    );
  });

  it("flags online events and drops their location", () => {
    expect(parseMeetupEventPage(online)).toEqual({ isOnline: true });
  });

  it("returns undefined when the page has no Event JSON-LD", () => {
    expect(parseMeetupEventPage("<html></html>")).toBeUndefined();
  });
});

describe("parseMeetupEventPage with unexpected shapes", () => {
  it("reads ImageObject pictures", () => {
    expect(
      parseMeetupEventPage(
        page({
          "@type": "Event",
          image: [{ "@type": "ImageObject", url: "https://example.org/a.jpg" }],
        }),
      )?.imageUrl,
    ).toBe("https://example.org/a.jpg");
  });

  it("does not throw on non-string fields", () => {
    expect(() =>
      parseMeetupEventPage(
        page({
          "@type": "Event",
          eventAttendanceMode: ["Offline"],
          image: 42,
          location: { name: { text: "Lieu" } },
        }),
      ),
    ).not.toThrow();
  });
});
