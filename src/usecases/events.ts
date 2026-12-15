import type {
  MeetupEvent,
  MeetupEventDetails,
  Video,
} from "@/entities/events/events";
import {
  type ParisDateTime,
  type PublicPath,
  toParisDateTime,
} from "@/entities/shared/values";
import {
  readMeetupEventDetails,
  readMeetupEvents,
  readPlaylist,
  storeVideoPoster,
  storeVideoThumbnail,
} from "@/infrastructure/events/events.repository";
import {
  collapseWhitespace,
  truncateOnWord,
  unlinkMarkdown,
} from "@/usecases/text";

export type UpcomingEvent = MeetupEvent & {
  /** Bracketed prefix of the Meetup title (`[LILLE]`, `[VISIO]`…), if any. */
  tag?: string;
  /** First paragraph of the description, as plain text. */
  summary?: string;
  /** Chosen non-mixity event, for Yeeso members only. */
  isMembersOnly: boolean;
  isOnline?: boolean;
  venue?: string;
  city?: string;
  /** Locally stored event picture. */
  image?: PublicPath;
};

export type VideoWithThumbnail = Video & {
  /** Small thumbnail, for cards. */
  thumbnail?: PublicPath;
  /** Sharpest available thumbnail, for the large player (first video only). */
  poster?: PublicPath;
};

/** `[LILLE] IT Women Talks` → `{ tag: "Lille", title: "IT Women Talks" }`. */
export function splitEventTitle(rawTitle: string): {
  tag?: string;
  title: string;
} {
  const match = rawTitle.match(/^\s*\[([^\]]+)\]\s*(.+)$/);
  if (!match) return { title: rawTitle.trim() };
  const tag = match[1].trim();
  return {
    tag: tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase(),
    title: match[2].trim(),
  };
}

const SUMMARY_LENGTH = 180;

/**
 * Meetup descriptions are Markdown, prefixed with the group name in capitals
 * (`IT WOMEN TALKS`). Keeps the first real paragraph, as plain text.
 */
export function summarizeDescription(description = ""): string | undefined {
  const first = withoutGroupName(description)
    .split(/\n\s*\n/)
    .map(toPlainText)
    .find(Boolean);
  return first && truncateOnWord(first, SUMMARY_LENGTH);
}

/** Drops a first line written in capitals only. */
function withoutGroupName(description: string): string {
  const [firstLine, ...rest] = description.split("\n");
  const isGroupName = /\p{Lu}/u.test(firstLine) && !/\p{Ll}/u.test(firstLine);
  return isGroupName ? rest.join("\n") : description;
}

const toPlainText = (paragraph: string) =>
  collapseWhitespace(
    unlinkMarkdown(paragraph)
      .replace(/(\*\*|__|\*|`)/g, "")
      .replace(/^\s*[#>]+\s*/gm, ""),
  );

/**
 * Members-only, chosen non-mixity events say so in their Meetup description
 * with a "Public : non mixte" line (Markdown emphasis and case vary). The
 * phrase alone is not enough: mixed events also describe the group as
 * meeting "en non-mixité choisie".
 */
export function isMembersOnlyEvent(description: string | undefined): boolean {
  return /public\s*[*_]*\s*:\s*[*_]*\s*non[\s-]*mixte/i.test(description ?? "");
}

/** Current Paris wall-clock time, in the same format as `MeetupEvent` dates. */
export function parisNow(now = new Date()): ParisDateTime {
  return toParisDateTime(now);
}

/** Events not over yet, soonest first. */
export function selectUpcomingEvents(
  events: MeetupEvent[],
  now: ParisDateTime,
): UpcomingEvent[] {
  return events
    .filter((event) => event.endsAt >= now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((event) => ({
      ...event,
      ...splitEventTitle(event.title),
      summary: summarizeDescription(event.description),
      isMembersOnly: isMembersOnlyEvent(event.description),
    }));
}

/** What the event use cases need from Meetup and YouTube. */
export type EventSource = {
  readMeetupEvents(): Promise<MeetupEvent[]>;
  readMeetupEventDetails(
    event: MeetupEvent,
  ): Promise<(MeetupEventDetails & { image?: PublicPath }) | undefined>;
  readPlaylist(playlistId: string): Promise<Video[]>;
  storeVideoThumbnail(video: Video): Promise<PublicPath | undefined>;
  storeVideoPoster(video: Video): Promise<PublicPath | undefined>;
};

export function createEventUseCases(source: EventSource) {
  async function getUpcomingEvents(now = parisNow()): Promise<UpcomingEvent[]> {
    const events = selectUpcomingEvents(await source.readMeetupEvents(), now);
    return Promise.all(
      events.map(async (event) => {
        const details = await source.readMeetupEventDetails(event);
        const { imageUrl: _remote, ...local } = details ?? {};
        const withDetails = { ...event, ...local };
        // A "[VISIO]" title wins over the venue Meetup may still list, and
        // holds even when the event page could not be read.
        if (event.tag === "Visio") {
          return {
            ...withDetails,
            isOnline: true,
            venue: undefined,
            city: undefined,
          };
        }
        return withDetails;
      }),
    );
  }

  /** A playlist's most recent videos first, with locally stored thumbnails. */
  async function getPlaylistVideos(
    playlistId: string,
    count: number,
  ): Promise<VideoWithThumbnail[]> {
    const latest = [...(await source.readPlaylist(playlistId))]
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, count);
    return Promise.all(
      latest.map(async (video, index) => ({
        ...video,
        thumbnail: await source.storeVideoThumbnail(video),
        // Only the first video is shown large before anything is played: the
        // others start playing when picked, so they never need a poster.
        poster: index === 0 ? await source.storeVideoPoster(video) : undefined,
      })),
    );
  }

  return { getUpcomingEvents, getPlaylistVideos };
}

export const { getUpcomingEvents, getPlaylistVideos } = createEventUseCases({
  readMeetupEvents,
  readMeetupEventDetails,
  readPlaylist,
  storeVideoThumbnail,
  storeVideoPoster,
});
