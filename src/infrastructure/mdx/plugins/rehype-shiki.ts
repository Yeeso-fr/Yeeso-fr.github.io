import rehypeShiki from "@shikijs/rehype";
import type { Element, Root, Text } from "hast";
import type { Pluggable } from "unified";

type HastNode = Element | Text | Root;

const textOf = (node: HastNode): string => {
  if (node.type === "text") return node.value;
  return "children" in node
    ? (node.children as HastNode[]).map(textOf).join("")
    : "";
};

const isCode = (node: Element["children"][number]): node is Element =>
  node.type === "element" && node.tagName === "code";

/** Keeps the raw code of each block in `data-code`, for the copy button. */
export const copyCodeTransformer = {
  name: "copy-code",
  pre(node: Element) {
    const code = node.children.find(isCode);
    if (code) node.properties["data-code"] = textOf(code);
  },
};

export const rehypeShikiPlugin: Pluggable = [
  rehypeShiki,
  {
    themes: {
      light: "github-light",
      dark: "github-dark",
    },
    defaultColor: false,
    transformers: [copyCodeTransformer],
  },
];
