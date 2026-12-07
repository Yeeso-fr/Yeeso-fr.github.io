import { faArrowRightLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { YOUTUBE_REPLAYS_URL } from "@/config/social-links";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import type { VideoWithThumbnail } from "@/usecases/events";
import { ReplayGallery } from "./ReplayGallery";
import "./EventsReplaySection.css";

type EventsReplaySectionProps = {
  replays: VideoWithThumbnail[];
};

export const EventsReplaySection = ({ replays }: EventsReplaySectionProps) => {
  return (
    <section
      className="events-replay-section"
      id="replays"
      aria-labelledby="events-replay-title"
    >
      <div className="container">
        <span className="section-eyebrow">YouTube</span>
        <h2 id="events-replay-title" className="events-section__title">
          Nos replays
        </h2>
        <p className="events-section__lead">
          Vous avez manqué une conférence ou une masterclass ? Retrouvez-les en
          vidéo sur notre chaîne YouTube.
        </p>

        <ReplayGallery videos={replays} />

        <footer>
          <StyledLink href={YOUTUBE_REPLAYS_URL} filled brandColor="mint">
            Voir tous nos replays{" "}
            <FontAwesomeIcon icon={faArrowRightLong} aria-hidden />
          </StyledLink>
        </footer>
      </div>
    </section>
  );
};
