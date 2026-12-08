import { AnchorTags } from "@/ui-kit/components/molecules/AnchorTags/AnchorTags";
import { EventsReplaySection } from "@/ui-kit/components/templates/EventsReplaySection/EventsReplaySection";
import { EventsSpeakSection } from "@/ui-kit/components/templates/EventsSpeakSection/EventsSpeakSection";
import { EventsUpcomingSection } from "@/ui-kit/components/templates/EventsUpcomingSection/EventsUpcomingSection";
import { PageHeader } from "@/ui-kit/components/templates/PageHeader/PageHeader";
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
        <EventsReplaySection replays={replays} />
        <EventsSpeakSection />
      </main>
    </>
  );
};
