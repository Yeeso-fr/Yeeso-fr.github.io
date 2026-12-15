import { faArrowRightLong } from "@fortawesome/free-solid-svg-icons";
import { youtubePlaylistUrl } from "@/config/social-links";
import { Icon } from "@/ui-kit/components/atoms/Icon/Icon";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import { VideoGallery } from "@/ui-kit/components/organisms/VideoGallery/VideoGallery";
import type { VideoWithThumbnail } from "@/usecases/events";
import "./VideoPlaylistSection.css";

type VideoPlaylistSectionProps = {
  /** Anchor of the section, also used to name its heading. */
  id: string;
  eyebrow: string;
  title: string;
  lead: string;
  playlistId: string;
  videos: VideoWithThumbnail[];
  /** Heading of the list next to the featured video. */
  othersTitle: string;
  linkLabel: string;
};

/** A YouTube playlist: its latest video to play, the others next to it, and
 *  a link to the whole playlist. Nothing is shown if the feed was empty. */
export const VideoPlaylistSection = ({
  id,
  eyebrow,
  title,
  lead,
  playlistId,
  videos,
  othersTitle,
  linkLabel,
}: VideoPlaylistSectionProps) => {
  if (videos.length === 0) return null;
  return (
    <section
      className="video-playlist-section"
      id={id}
      aria-labelledby={`${id}-title`}
    >
      <div className="container">
        <span className="section-eyebrow">{eyebrow}</span>
        <h2 id={`${id}-title`} className="video-playlist-section__title">
          {title}
        </h2>
        <p className="video-playlist-section__lead">{lead}</p>

        <VideoGallery videos={videos} othersTitle={othersTitle} />

        <footer>
          <StyledLink
            href={youtubePlaylistUrl(playlistId)}
            filled
            brandColor="mint"
          >
            {linkLabel} <Icon icon={faArrowRightLong} />
          </StyledLink>
        </footer>
      </div>
    </section>
  );
};
