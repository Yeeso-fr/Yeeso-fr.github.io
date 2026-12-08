import type { Root } from "mdast";
import { basePath as siteBasePath } from "@/config/site";
import { visitJsxImages } from "./jsx-images";

// Raw JSX tags (<img>) in MDX content bypass the `components` override map
// entirely (unlike markdown-syntax elements), so MdxImg's basePath prefixing
// never runs for them. Prefix root-relative `src` values here instead, at
// compile time, so local assets resolve correctly under the GitHub Pages sub-path.
export const remarkBasePath =
  ({ basePath = siteBasePath } = {}) =>
  (tree: Root) => {
    if (!basePath) return;
    visitJsxImages(tree, (_, src) => {
      if (src.value.startsWith("/")) src.value = `${basePath}${src.value}`;
    });
  };
