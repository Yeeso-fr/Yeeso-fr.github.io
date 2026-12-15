"use client";

import { faPlay } from "@fortawesome/free-solid-svg-icons";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { type RefObject, useEffect, useRef, useState } from "react";
import { basePath } from "@/config/site";
import { Icon } from "@/ui-kit/components/atoms/Icon/Icon";
import type { VideoWithThumbnail } from "@/usecases/events";
import "./VideoGallery.css";

const formatDate = (date: string) =>
  format(parseISO(date), "d MMMM yyyy", { locale: fr });

type VideoGalleryProps = {
  videos: VideoWithThumbnail[];
  /** Heading of the list next to the featured video. */
  othersTitle: string;
};

const selectedVideo = (videos: VideoWithThumbnail[], id?: string) =>
  videos.find((video) => video.id === id) ?? videos[0];

const PlayerFrame = ({
  video,
  ref,
}: {
  video: VideoWithThumbnail;
  ref: RefObject<HTMLIFrameElement | null>;
}) => (
  <iframe
    ref={ref}
    className="replay-player__frame"
    src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
    title={video.title}
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
    allowFullScreen
  />
);

/** The featured video: its still until played, then the YouTube player. */
const ReplayPlayer = ({
  video,
  isPlaying,
  frameRef,
  onPlay,
}: {
  video: VideoWithThumbnail;
  isPlaying: boolean;
  frameRef: RefObject<HTMLIFrameElement | null>;
  onPlay: () => void;
}) => (
  <div className="replay-player">
    {isPlaying ? (
      <PlayerFrame ref={frameRef} video={video} />
    ) : (
      <PlayerFacade video={video} onPlay={onPlay} />
    )}
  </div>
);

/** The video's still, until the visitor plays it. */
const PlayerFacade = ({
  video,
  onPlay,
}: {
  video: VideoWithThumbnail;
  onPlay: () => void;
}) => {
  const still = video.poster ?? video.thumbnail;
  return (
    <button type="button" className="replay-player__facade" onClick={onPlay}>
      {still && (
        <img
          className="replay-player__thumbnail"
          src={`${basePath}${still}`}
          alt=""
          width={480}
          height={360}
        />
      )}
      <span className="replay-player__play" aria-hidden="true">
        <Icon icon={faPlay} />
      </span>
      <span className="sr-only">Lancer la vidéo : {video.title}</span>
    </button>
  );
};

const ReplayCard = ({
  video,
  onPlay,
}: {
  video: VideoWithThumbnail;
  onPlay: () => void;
}) => (
  <button type="button" className="replay-card" onClick={onPlay}>
    <span className="replay-card__thumbnail">
      {video.thumbnail && (
        <img
          src={`${basePath}${video.thumbnail}`}
          alt=""
          width={480}
          height={360}
          loading="lazy"
          decoding="async"
        />
      )}
      <span className="replay-card__play" aria-hidden="true">
        <Icon icon={faPlay} />
      </span>
    </span>
    <span className="replay-card__text">
      <span className="sr-only">Lancer la vidéo : </span>
      <span className="replay-card__title">{video.title}</span>
      <span className="replay-card__date">{formatDate(video.publishedAt)}</span>
    </span>
  </button>
);

const OtherVideos = ({
  title,
  videos,
  onPlay,
}: {
  title: string;
  videos: VideoWithThumbnail[];
  onPlay: (video: VideoWithThumbnail) => void;
}) => (
  <div className="replay-gallery__others">
    <h3 className="replay-gallery__others-title">{title}</h3>
    <ul className="replay-gallery__list">
      {videos.map((video) => (
        <li key={video.id}>
          <ReplayCard video={video} onPlay={() => onPlay(video)} />
        </li>
      ))}
    </ul>
  </div>
);

/**
 * Featured video plus the other ones. Click-to-load: nothing is
 * requested from YouTube (thumbnails are stored on our own domain at build
 * time) until the visitor plays a video, which then loads from
 * youtube-nocookie.com.
 */
export const VideoGallery = ({ videos, othersTitle }: VideoGalleryProps) => {
  const [selectedId, setSelectedId] = useState(videos[0]?.id);
  const [isPlaying, setIsPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  // The button that started playback is gone (replaced by the player, or
  // moved out of the "previous" list): hand keyboard focus to the player
  // so it is not lost at the top of the page.
  useEffect(() => {
    if (isPlaying && selectedId) frameRef.current?.focus();
  }, [isPlaying, selectedId]);
  const selected = selectedVideo(videos, selectedId);
  if (!selected) return null;
  const others = videos.filter((video) => video.id !== selected.id);
  const play = (video: VideoWithThumbnail) => {
    setSelectedId(video.id);
    setIsPlaying(true);
  };

  return (
    <div className="replay-gallery">
      <div className="replay-gallery__featured">
        <ReplayPlayer
          video={selected}
          isPlaying={isPlaying}
          frameRef={frameRef}
          onPlay={() => play(selected)}
        />
        <h3 className="replay-gallery__title">{selected.title}</h3>
        <p className="replay-gallery__meta">
          Publié le {formatDate(selected.publishedAt)}. La vidéo est chargée
          depuis YouTube au clic.
        </p>
      </div>

      {others.length > 0 && (
        <OtherVideos title={othersTitle} videos={others} onPlay={play} />
      )}
    </div>
  );
};
