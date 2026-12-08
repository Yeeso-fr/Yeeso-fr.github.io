"use client";

import { faPause, faPlay } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type React from "react";
import { useEffect, useState } from "react";
import "./GifPlayer.css";

type GifPlayerProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
};

/** The first frame of the GIF, as a still image; null until ready. */
function useFirstFrame(src: string): string | null {
  const [poster, setPoster] = useState<string | null>(null);
  useEffect(() => {
    const image = new Image();
    image.src = src;
    image.onload = () => setPoster(drawFirstFrame(image));
  }, [src]);
  return poster;
}

function drawFirstFrame(image: HTMLImageElement): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(image, 0, 0);
  try {
    return canvas.toDataURL();
  } catch {
    // Cross-origin GIF: the canvas is tainted and cannot be exported.
    // We keep playing the GIF and simply offer no pause control.
    return null;
  }
}

/** Playing, unless the visitor asked for reduced motion (decided on mount). */
function useInitiallyPlaying() {
  const [isPlaying, setIsPlaying] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsPlaying(false);
    }
  }, []);
  return [isPlaying, setIsPlaying] as const;
}

/** The animation, or its first frame while paused. */
const shownSource = (src: string, poster: string | null, isPlaying: boolean) =>
  isPlaying || !poster ? src : poster;

const PlayToggle = ({
  isPlaying,
  onToggle,
}: {
  isPlaying: boolean;
  onToggle: () => void;
}) => (
  <button type="button" className="gif-player__toggle" onClick={onToggle}>
    <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} aria-hidden />
    <span className="sr-only">
      {isPlaying ? "Mettre le GIF animé en pause" : "Lire le GIF animé"}
    </span>
  </button>
);

/**
 * Renders an animated GIF with a play/pause control, in the spirit of gifa11y.
 *
 * The first frame is captured to a canvas to build a static poster, so the
 * animation can be paused on demand. Visitors who set `prefers-reduced-motion`
 * get the GIF paused by default; everyone can toggle it either way.
 */
export const GifPlayer = ({ src, alt = "", ...props }: GifPlayerProps) => {
  const poster = useFirstFrame(src);
  const [isPlaying, setIsPlaying] = useInitiallyPlaying();

  return (
    <span className="gif-player">
      <img
        src={shownSource(src, poster, isPlaying)}
        alt={alt}
        loading="lazy"
        {...props}
      />
      {poster && (
        <PlayToggle
          isPlaying={isPlaying}
          onToggle={() => setIsPlaying((playing) => !playing)}
        />
      )}
    </span>
  );
};
