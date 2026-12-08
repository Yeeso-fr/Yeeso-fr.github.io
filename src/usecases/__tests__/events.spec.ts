import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { type MeetupEvent, MeetupEventSchema } from "@/entities/events/events";
import { ParisDateTimeSchema } from "@/entities/shared/values";
import {
  isMembersOnlyEvent,
  parisNow,
  selectUpcomingEvents,
  splitEventTitle,
  summarizeDescription,
} from "@/usecases/events";

const at = (value: string) => ParisDateTimeSchema.parse(value);

function makeEvent(
  overrides: Partial<z.input<typeof MeetupEventSchema>> = {},
): MeetupEvent {
  return MeetupEventSchema.parse({
    id: "event",
    title: "Événement",
    url: "https://www.meetup.com/yeeso-itwomen-network/events/1/",
    startsAt: "2026-12-11T12:30:00",
    endsAt: "2026-12-11T13:30:00",
    ...overrides,
  });
}

describe("splitEventTitle", () => {
  it("extracts the bracketed prefix as a capitalized tag", () => {
    expect(splitEventTitle("[LILLE] IT Women Talks")).toEqual({
      tag: "Lille",
      title: "IT Women Talks",
    });
  });

  it("leaves titles without prefix untouched", () => {
    expect(splitEventTitle("Café Yeeso")).toEqual({ title: "Café Yeeso" });
  });
});

describe("parisNow", () => {
  it("returns Paris wall-clock time (UTC+1 in winter)", () => {
    expect(parisNow(new Date("2026-12-07T21:30:00Z"))).toBe(
      "2026-12-07T22:30:00",
    );
  });
});

describe("selectUpcomingEvents", () => {
  const past = makeEvent({
    id: "past",
    startsAt: "2026-12-01T12:00:00",
    endsAt: "2026-12-01T13:00:00",
  });
  const later = makeEvent({
    id: "later",
    startsAt: "2027-02-15T18:45:00",
    endsAt: "2027-02-15T21:00:00",
  });
  const ongoing = makeEvent({
    id: "ongoing",
    startsAt: "2026-12-07T22:00:00",
    endsAt: "2026-12-07T23:00:00",
  });
  const now = at("2026-12-07T22:30:00");

  it("drops finished events, keeps ongoing ones, soonest first", () => {
    expect(
      selectUpcomingEvents([later, past, ongoing], now).map(
        (event) => event.id,
      ),
    ).toEqual(["ongoing", "later"]);
  });
});

describe("summarizeDescription", () => {
  it("drops the group name line and Markdown, keeps the first paragraph", () => {
    expect(
      summarizeDescription(
        "IT WOMEN TALKS\nUn café avec **Yeeso**, animé par [@Monica](https://slack.com/x).\n\nAu programme : …",
      ),
    ).toBe("Un café avec Yeeso, animé par @Monica.");
  });

  it("truncates long paragraphs on a word boundary", () => {
    expect(
      summarizeDescription("mot ".repeat(100))?.length,
    ).toBeLessThanOrEqual(181);
  });
});

describe("isMembersOnlyEvent", () => {
  it("flags a description with a « Public : non mixte » line", () => {
    expect(isMembersOnlyEvent("Atelier\n\nPublic: **non Mixte**\n")).toBe(true);
  });

  it("ignores the group's own « non mixité choisie » blurb", () => {
    expect(
      isMembersOnlyEvent(
        "Public mixte.\n\nNous nous rencontrons en non mixité choisie de genre.",
      ),
    ).toBe(false);
  });

  it("accepts emphasis before the colon (**Public** : non mixte)", () => {
    expect(isMembersOnlyEvent("**Public** : non mixte")).toBe(true);
  });

  it("treats events without description as open", () => {
    expect(isMembersOnlyEvent(undefined)).toBe(false);
  });
});

describe("summarizeDescription first line and Markdown", () => {
  it("keeps a first line that is content, not the group name", () => {
    expect(summarizeDescription("📅 Un café entre membres")).toBe(
      "📅 Un café entre membres",
    );
  });

  it("keeps underscores inside words and handles", () => {
    expect(summarizeDescription("Animé par @marie_dupont")).toBe(
      "Animé par @marie_dupont",
    );
  });

  describe("event text details", () => {
    it("only reads a tag at the very start, and trims both parts", () => {
      expect(splitEventTitle("  [ lille ]   Atelier  ")).toEqual({
        tag: "Lille",
        title: "Atelier",
      });
      expect(splitEventTitle("Atelier [Lille] CV")).toEqual({
        title: "Atelier [Lille] CV",
      });
      expect(splitEventTitle("  Atelier  ")).toEqual({ title: "Atelier" });
    });

    it("splits paragraphs on blank lines, even with spaces in them", () => {
      expect(summarizeDescription("Premier.\n  \nSecond.")).toBe("Premier.");
    });

    it("removes heading and quote marks only at the start of a line", () => {
      expect(summarizeDescription("## Titre\n> Citation C#")).toBe(
        "Titre Citation C#",
      );
    });

    it("returns nothing for an empty description", () => {
      expect(summarizeDescription()).toBeUndefined();
      expect(summarizeDescription("IT WOMEN TALKS")).toBeUndefined();
    });

    it("keeps a first line in lower case or without letters", () => {
      expect(summarizeDescription("2027\n\nSuite")).toBe("2027");
    });

    it("recognizes « Public : non mixte » with any spacing or hyphen", () => {
      expect(isMembersOnlyEvent("Public:non-mixte")).toBe(true);
      expect(isMembersOnlyEvent("Public  :  non mixte")).toBe(true);
      expect(isMembersOnlyEvent("Public : _non mixte_")).toBe(true);
      expect(isMembersOnlyEvent("Public : mixte")).toBe(false);
    });

    it("keeps an event until the minute it ends", () => {
      const endingNow = makeEvent({
        id: "ending",
        startsAt: "2026-12-07T21:00:00",
        endsAt: "2026-12-07T22:30:00",
      });
      expect(
        selectUpcomingEvents([endingNow], at("2026-12-07T22:30:00")),
      ).toHaveLength(1);
    });
  });
});
