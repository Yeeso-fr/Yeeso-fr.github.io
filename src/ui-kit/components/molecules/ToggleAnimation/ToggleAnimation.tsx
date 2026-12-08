"use client";

import { faPause, faPlay } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import { Icon } from "@/ui-kit/components/atoms/Icon/Icon";
import "./ToggleAnimation.css";

/** Pauses or plays the site's animations, and remembers the choice. */
function applyAnimations(isPlaying: boolean): void {
  if (isPlaying) {
    document.documentElement.removeAttribute("data-animations");
  } else {
    document.documentElement.setAttribute("data-animations", "paused");
  }
  localStorage.setItem("animations", isPlaying ? "playing" : "paused");
}

export const ToggleAnimation = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("animations");
    if (stored === "paused") {
      setIsPlaying(false);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) applyAnimations(isPlaying);
  }, [isPlaying, mounted]);

  return (
    <button
      type="button"
      className="animation-toggle icon-toggle-button"
      onClick={() => setIsPlaying((prev) => !prev)}
    >
      <Icon icon={isPlaying ? faPause : faPlay} />
      <span className="sr-only" aria-live="polite">
        {isPlaying ? "Mettre les animations en pause" : "Lire les animations"}
      </span>
    </button>
  );
};
