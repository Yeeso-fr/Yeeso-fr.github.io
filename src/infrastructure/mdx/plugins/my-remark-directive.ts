import type { Node, Root } from "mdast";
import type { ContainerDirective, LeafDirective } from "mdast-util-directive";
import { visit } from "unist-util-visit";

type BlockDirective = ContainerDirective | LeafDirective;

const isBlockDirective = (node: Node): node is BlockDirective =>
  node.type === "containerDirective" || node.type === "leafDirective";

/** `:::warning` → `<div class="alert alert-warning">`; `info` by default. */
function toAlert(directive: BlockDirective): void {
  directive.data = {
    ...directive.data,
    hName: "div",
    hProperties: {
      ...directive.attributes,
      className: ["alert", `alert-${directive.name || "info"}`],
    },
  };
}

export const myRemarkDirectivePlugin = () => (tree: Root) => {
  visit(tree, (node: Node) => {
    if (isBlockDirective(node)) toAlert(node);
  });
};
