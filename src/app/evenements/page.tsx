import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { YOUTUBE_REPLAYS_PLAYLIST_ID } from "@/config/social-links";
import { EventsPage } from "@/ui-kit/pages/Events/EventsPage";
import { getPlaylistVideos, getUpcomingEvents } from "@/usecases/events";

export const metadata: Metadata = buildPageMetadata({
  title: "Événements",
  description:
    "Les prochains événements Yeeso (IT Women Talks, cafés networking, masterclasses), nos replays et comment prendre la parole lors de nos événements.",
  path: "/evenements",
  basePath,
});

export default async function Page() {
  const [events, replays] = await Promise.all([
    getUpcomingEvents(),
    getPlaylistVideos(YOUTUBE_REPLAYS_PLAYLIST_ID, 4),
  ]);
  return <EventsPage events={events} replays={replays} />;
}
