import type React from "react";
import { withBasePath } from "@/config/site";
import { GifPlayer } from "@/ui-kit/components/molecules/GifPlayer/GifPlayer";

export const MdxImg = ({
  src,
  ...props
}: Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
}) => {
  const resolvedSrc = withBasePath(src);

  if (/\.gif($|\?)/i.test(src)) {
    return <GifPlayer src={resolvedSrc} {...props} />;
  }

  return (
    // biome-ignore lint/a11y/useAltText: alt is always supplied by the MDX author via ...props
    <img src={resolvedSrc} loading="lazy" {...props} />
  );
};
