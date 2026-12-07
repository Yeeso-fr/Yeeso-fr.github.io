import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { EventsPage } from "@/ui-kit/pages/Events/EventsPage";
import { getLatestReplays, getUpcomingEvents } from "@/usecases/events";

const basePath = process.env.PAGES_BASE_PATH ?? "";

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
    getLatestReplays(4),
  ]);
  return <EventsPage events={events} replays={replays} />;
}
