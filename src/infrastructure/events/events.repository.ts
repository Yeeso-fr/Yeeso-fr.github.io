import { MEETUP_ICAL_URL, youtubePlaylistFeedUrl } from "@/config/social-links";
import type {
  MeetupEvent,
  MeetupEventDetails,
  Video,
} from "@/entities/events/events";
import type { PublicPath } from "@/entities/shared/values";
import { parseMeetupIcal } from "@/infrastructure/events/ical";
import { parseMeetupEventPage } from "@/infrastructure/events/meetup-page";
import { parseYoutubeFeed } from "@/infrastructure/events/youtube-feed";
import { storeRemoteImage } from "@/infrastructure/shared/remote-image";

/**
 * Fetched at build time. A feed that is down must not break the build: the
 * page then falls back to plain links to Meetup and YouTube.
 */
async function fetchText(url: string): Promise<string | undefined> {
  try {
    const response = await fetch(url, {
      // Next keeps build-time fetch responses in .next/cache, which CI
      // restores between builds. Expire them after an hour so the nightly
      // rebuild fetches new events and replays. ("no-store" is not allowed
      // in a static export.)
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.warn(`[events] ${url} answered ${response.status}`);
      return undefined;
    }
    return await response.text();
  } catch (error) {
    console.warn(`[events] could not fetch ${url}`, error);
    return undefined;
  }
}

export async function readMeetupEvents(): Promise<MeetupEvent[]> {
  const ical = await fetchText(MEETUP_ICAL_URL);
  return ical ? parseMeetupIcal(ical) : [];
}

/** Venue, attendance mode and picture, with the picture stored locally. */
export async function readMeetupEventDetails(
  event: MeetupEvent,
): Promise<(MeetupEventDetails & { image?: PublicPath }) | undefined> {
  const details = await readEventPage(event.url);
  if (!details) return undefined;
  return { ...details, image: await storeEventImage(event, details) };
}

async function readEventPage(
  url: string,
): Promise<MeetupEventDetails | undefined> {
  const html = await fetchText(url);
  try {
    return html ? parseMeetupEventPage(html) : undefined;
  } catch (error) {
    console.warn(`[events] could not read ${url}`, error);
    return undefined;
  }
}

/** Stored under the Meetup event number, which stays stable. */
function storeEventImage(
  event: MeetupEvent,
  details: MeetupEventDetails,
): Promise<PublicPath | undefined> {
  const eventId = event.url.match(/events\/(\d+)/)?.[1];
  if (!details.imageUrl || !eventId) return Promise.resolve(undefined);
  return storeRemoteImage(details.imageUrl, `meetup-${eventId}`);
}

export async function readPlaylist(playlistId: string): Promise<Video[]> {
  const xml = await fetchText(youtubePlaylistFeedUrl(playlistId));
  return xml ? parseYoutubeFeed(xml) : [];
}

/** 480×360 YouTube thumbnail, stored locally (~20 KB): for small cards. */
export function storeVideoThumbnail(
  video: Video,
): Promise<PublicPath | undefined> {
  return storeRemoteImage(
    `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
    `youtube-${video.id}`,
  );
}

/**
 * Sharpest thumbnail YouTube has for the large player: 1280×720 (WebP, then
 * JPEG) when the uploaded thumbnail was that big, else 640×480, else 480×360.
 */
export function storeVideoPoster(
  video: Video,
): Promise<PublicPath | undefined> {
  return storeRemoteImage(
    [
      `https://i.ytimg.com/vi_webp/${video.id}/maxresdefault.webp`,
      `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${video.id}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
    ],
    `youtube-${video.id}-large`,
  );
}
