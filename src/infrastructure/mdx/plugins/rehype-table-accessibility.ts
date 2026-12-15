import type { Element, Parents, Root } from "hast";
import { visit } from "unist-util-visit";

const classNames = (node: Element) =>
  (node.properties.className as string[] | undefined) ?? [];

const isWrapper = (node: Parents): boolean =>
  node.type === "element" &&
  node.tagName === "div" &&
  classNames(node).includes("table-wrapper");

/** Header cells of `section` describe their column or their row. */
function setScope(section: Element, scope: "col" | "row"): void {
  visit(section, "element", (cell: Element) => {
    if (cell.tagName === "th") cell.properties = { ...cell.properties, scope };
  });
}

function scopeHeaders(table: Element): void {
  visit(table, "element", (section: Element) => {
    if (section.tagName === "thead") setScope(section, "col");
    if (section.tagName === "tbody") setScope(section, "row");
  });
}

/** A focusable wrapper lets keyboard users scroll a wide table. */
const wrap = (table: Element): Element => ({
  type: "element",
  tagName: "div",
  properties: { className: ["table-wrapper"], tabIndex: 0 },
  children: [table],
});

function wrapIfBare(
  table: Element,
  index: number | undefined,
  parent: Parents | undefined,
): void {
  if (!parent || index === undefined || isWrapper(parent)) return;
  parent.children[index] = wrap(table);
}

function makeAccessible(
  node: Element,
  index: number | undefined,
  parent: Parents | undefined,
): void {
  if (isWrapper(node)) node.properties.tabIndex = 0;
  if (node.tagName !== "table") return;
  scopeHeaders(node);
  wrapIfBare(node, index, parent);
}

export const rehypeTableAccessibility = () => (tree: Root) => {
  visit(tree, "element", makeAccessible);
};
