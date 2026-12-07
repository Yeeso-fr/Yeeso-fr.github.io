"use client";

import { faPlay } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { useEffect, useRef, useState } from "react";
import type { VideoWithThumbnail } from "@/usecases/events";

const basePath = process.env.PAGES_BASE_PATH ?? "";

const formatDate = (date: string) =>
  format(parseISO(date), "d MMMM yyyy", { locale: fr });

type ReplayGalleryProps = {
  videos: VideoWithThumbnail[];
};

/**
 * Featured replay plus the previous ones. Click-to-load: nothing is
 * requested from YouTube (thumbnails are stored on our own domain at build
 * time) until the visitor plays a video, which then loads from
 * youtube-nocookie.com.
 */
export const ReplayGallery = ({ videos }: ReplayGalleryProps) => {
  const [selectedId, setSelectedId] = useState(videos[0]?.id);
  const [isPlaying, setIsPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  // The button that started playback is gone (replaced by the player, or
  // moved out of the "previous" list): hand keyboard focus to the player
  // so it is not lost at the top of the page.
  useEffect(() => {
    if (isPlaying && selectedId) frameRef.current?.focus();
  }, [isPlaying, selectedId]);
  const selected = videos.find((video) => video.id === selectedId) ?? videos[0];
  if (!selected) return null;
  const others = videos.filter((video) => video.id !== selected.id);

  return (
    <div className="replay-gallery">
      <div className="replay-gallery__featured">
        <div className="replay-player">
          {isPlaying ? (
            <iframe
              ref={frameRef}
              className="replay-player__frame"
              src={`https://www.youtube-nocookie.com/embed/${selected.id}?autoplay=1`}
              title={selected.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              className="replay-player__facade"
              onClick={() => setIsPlaying(true)}
            >
              {(selected.poster ?? selected.thumbnail) && (
                <img
                  className="replay-player__thumbnail"
                  src={`${basePath}${selected.poster ?? selected.thumbnail}`}
                  alt=""
                  width={480}
                  height={360}
                />
              )}
              <span className="replay-player__play" aria-hidden="true">
                <FontAwesomeIcon icon={faPlay} />
              </span>
              <span className="sr-only">
                Lancer la vidéo : {selected.title}
              </span>
            </button>
          )}
        </div>
        <h3 className="replay-gallery__title">{selected.title}</h3>
        <p className="replay-gallery__meta">
          Publié le {formatDate(selected.publishedAt)}. La vidéo est chargée
          depuis YouTube au clic.
        </p>
      </div>

      {others.length > 0 && (
        <div className="replay-gallery__others">
          <h3 className="replay-gallery__others-title">Replays précédents</h3>
          <ul className="replay-gallery__list">
            {others.map((video) => (
              <li key={video.id}>
                <button
                  type="button"
                  className="replay-card"
                  onClick={() => {
                    setSelectedId(video.id);
                    setIsPlaying(true);
                  }}
                >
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
                      <FontAwesomeIcon icon={faPlay} />
                    </span>
                  </span>
                  <span className="replay-card__text">
                    <span className="sr-only">Lancer la vidéo : </span>
                    <span className="replay-card__title">{video.title}</span>
                    <span className="replay-card__date">
                      {formatDate(video.publishedAt)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
