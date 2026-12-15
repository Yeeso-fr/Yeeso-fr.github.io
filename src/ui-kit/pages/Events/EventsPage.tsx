import { YOUTUBE_REPLAYS_PLAYLIST_ID } from "@/config/social-links";
import { AnchorTags } from "@/ui-kit/components/molecules/AnchorTags/AnchorTags";
import { EventsSpeakSection } from "@/ui-kit/components/templates/EventsSpeakSection/EventsSpeakSection";
import { EventsUpcomingSection } from "@/ui-kit/components/templates/EventsUpcomingSection/EventsUpcomingSection";
import { PageHeader } from "@/ui-kit/components/templates/PageHeader/PageHeader";
import { VideoPlaylistSection } from "@/ui-kit/components/templates/VideoPlaylistSection/VideoPlaylistSection";
import type { UpcomingEvent, VideoWithThumbnail } from "@/usecases/events";

const SECTIONS = [
  { id: "prochains-evenements", label: "Prochains rendez-vous" },
  { id: "replays", label: "Replays" },
  { id: "prendre-la-parole", label: "Prendre la parole" },
];

type EventsPageProps = {
  events: UpcomingEvent[];
  replays: VideoWithThumbnail[];
};

export const EventsPage = ({ events, replays }: EventsPageProps) => {
  return (
    <>
      <PageHeader title="Événements" />
      <main id="maincontent" tabIndex={-1} className="main">
        <AnchorTags
          items={SECTIONS}
          ariaLabel="Sections de la page Événements"
        />
        <EventsUpcomingSection events={events} />
        <VideoPlaylistSection
          id="replays"
          eyebrow="YouTube"
          title="Nos replays"
          lead="Vous avez manqué une conférence ou une masterclass ? Retrouvez-les en vidéo sur notre chaîne YouTube."
          playlistId={YOUTUBE_REPLAYS_PLAYLIST_ID}
          videos={replays}
          othersTitle="Replays précédents"
          linkLabel="Voir tous nos replays"
        />
        <EventsSpeakSection />
      </main>
    </>
  );
};
