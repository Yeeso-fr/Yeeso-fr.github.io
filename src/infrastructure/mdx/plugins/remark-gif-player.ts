import type { Root } from "mdast";
import { visitJsxImages } from "./jsx-images";

const GIF_SRC = /\.gif($|\?)/i;

// Raw JSX tags (<img>) in MDX content bypass the `components` override map
// entirely (see remark-base-path), so `img: MdxImg` never runs for them and
// cannot swap animated GIFs for the interactive player. Rewrite the node name
// to `GifPlayer` at compile time instead — capitalized identifiers *are*
// resolved from the MDX component scope, so `components.GifPlayer` renders.
//
// Runs after remark-base-path so the `src` attribute is already prefixed.
export const remarkGifPlayer = () => (tree: Root) => {
  visitJsxImages(tree, (image, src) => {
    if (GIF_SRC.test(src.value)) image.name = "GifPlayer";
  });
};
