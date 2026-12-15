import { describe, expect, it } from "vitest";
import { parseMeetupIcal } from "@/infrastructure/events/ical";

const ical = [
  "BEGIN:VCALENDAR",
  "BEGIN:VTIMEZONE",
  "DTSTART:19700329T020000",
  "END:VTIMEZONE",
  "BEGIN:VEVENT",
  "UID:event_1@meetup.com",
  "DTSTART;TZID=Europe/Paris:20270215T184500",
  "DTEND;TZID=Europe/Paris:20270215T210000",
  "SUMMARY:[LILLE] IT Women Talks\\, édition",
  "  spéciale",
  "URL;VALUE=URI:https://www.meetup.com/yeeso-itwomen-network/events/1/",
  "STATUS:CONFIRMED",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:event_2@meetup.com",
  "DTSTART;TZID=Europe/Paris:20270301T120000",
  "DTEND;TZID=Europe/Paris:20270301T130000",
  "SUMMARY:Annulé",
  "URL;VALUE=URI:https://www.meetup.com/yeeso-itwomen-network/events/2/",
  "STATUS:CANCELLED",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:event_3@meetup.com",
  "SUMMARY:Sans date",
  "URL;VALUE=URI:https://www.meetup.com/yeeso-itwomen-network/events/3/",
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

describe("parseMeetupIcal", () => {
  it("keeps confirmed events and skips cancelled or malformed ones", () => {
    expect(parseMeetupIcal(ical).map((event) => event.id)).toEqual([
      "event_1@meetup.com",
    ]);
  });

  it("unfolds continuation lines and unescapes text", () => {
    expect(parseMeetupIcal(ical)[0].title).toBe(
      "[LILLE] IT Women Talks, édition spéciale",
    );
  });

  it("converts dates to Paris wall-clock date-times", () => {
    expect(parseMeetupIcal(ical)[0].startsAt).toBe("2027-02-15T18:45:00");
  });

  it("reads the event URL despite the VALUE parameter", () => {
    expect(parseMeetupIcal(ical)[0].url).toBe(
      "https://www.meetup.com/yeeso-itwomen-network/events/1/",
    );
  });
});

describe("parseMeetupIcal edge cases", () => {
  const event = (lines: string[]) =>
    [
      "BEGIN:VEVENT",
      "UID:event_9@meetup.com",
      "SUMMARY:Événement",
      "URL;VALUE=URI:https://www.meetup.com/yeeso-itwomen-network/events/9/",
      ...lines,
      "END:VEVENT",
    ].join("\r\n");

  it("converts UTC dates to Paris time", () => {
    expect(
      parseMeetupIcal(
        event(["DTSTART:20270215T174500Z", "DTEND:20270215T200000Z"]),
      )[0].startsAt,
    ).toBe("2027-02-15T18:45:00");
  });

  it("ignores properties of nested components such as VALARM", () => {
    expect(
      parseMeetupIcal(
        event([
          "DTSTART;TZID=Europe/Paris:20270215T184500",
          "DTEND;TZID=Europe/Paris:20270215T210000",
          "DESCRIPTION:Le vrai texte",
          "BEGIN:VALARM",
          "DESCRIPTION:Reminder",
          "END:VALARM",
        ]),
      )[0].description,
    ).toBe("Le vrai texte");
  });

  const dated = [
    "DTSTART;TZID=Europe/Paris:20270215T184500",
    "DTEND;TZID=Europe/Paris:20270215T210000",
  ];

  it("turns escaped line breaks into new lines and keeps escaped ; and ,", () => {
    expect(
      parseMeetupIcal(
        event([...dated, "DESCRIPTION:Un\\nDeux\\NTrois\\; quatre\\, cinq"]),
      )[0].description,
    ).toBe("Un\nDeux\nTrois; quatre, cinq");
  });

  it("ignores lines without a property", () => {
    expect(
      parseMeetupIcal(event([...dated, "texte sans deux-points"])),
    ).toHaveLength(1);
  });

  it("rejects a date followed by extra text", () => {
    expect(
      parseMeetupIcal(
        event([
          "DTSTART;TZID=Europe/Paris:20270215T184500 suite",
          "DTEND;TZID=Europe/Paris:20270215T210000",
        ]),
      ),
    ).toEqual([]);
  });

  it("only reads BEGIN and END markers that fill a whole line", () => {
    const quoted = [
      "BEGIN:VEVENT",
      "UID:event_9@meetup.com",
      "SUMMARY:Événement",
      "URL;VALUE=URI:https://www.meetup.com/yeeso-itwomen-network/events/9/",
      ...dated,
      "DESCRIPTION:on écrit END:VEVENT ou BEGIN:VALARM dans le texte",
      "END:VEVENT",
    ].join("\r\n");
    expect(parseMeetupIcal(quoted)[0].description).toBe(
      "on écrit END:VEVENT ou BEGIN:VALARM dans le texte",
    );
  });
});
