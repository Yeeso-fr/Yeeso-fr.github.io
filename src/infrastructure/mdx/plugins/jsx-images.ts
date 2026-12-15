import type { Node, Root } from "mdast";
import type {
  MdxJsxAttribute,
  MdxJsxFlowElement,
  MdxJsxTextElement,
} from "mdast-util-mdx-jsx";
import { visit } from "unist-util-visit";

type JsxElement = MdxJsxFlowElement | MdxJsxTextElement;
type SrcAttribute = MdxJsxAttribute & { value: string };

const isJsxImage = (node: Node): node is JsxElement =>
  (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") &&
  (node as JsxElement).name === "img";

const isSrc = (
  attribute: JsxElement["attributes"][number],
): attribute is SrcAttribute =>
  attribute.type === "mdxJsxAttribute" &&
  attribute.name === "src" &&
  typeof attribute.value === "string";

/**
 * Calls `onImage` for each raw JSX `<img>` of an MDX tree that has a plain
 * `src`. Raw JSX tags bypass the MDX `components` map, so plugins rewrite
 * them at compile time instead.
 */
export function visitJsxImages(
  tree: Root,
  onImage: (image: JsxElement, src: SrcAttribute) => void,
): void {
  visit(tree, (node: Node) => {
    const src = isJsxImage(node) ? node.attributes.find(isSrc) : undefined;
    if (src) onImage(node as JsxElement, src);
  });
}
