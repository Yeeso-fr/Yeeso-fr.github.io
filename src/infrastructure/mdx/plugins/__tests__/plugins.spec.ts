import type { Element, Root as HastRoot } from "hast";
import type { Root as MdastRoot } from "mdast";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { afterEach, describe, expect, it, vi } from "vitest";
import { myRemarkDirectivePlugin } from "@/infrastructure/mdx/plugins/my-remark-directive";
import { rehypeAutolinkHeadingsPlugin } from "@/infrastructure/mdx/plugins/rehype-autolink-headings";
import { rehypeShikiPlugin } from "@/infrastructure/mdx/plugins/rehype-shiki";
import { rehypeSlug } from "@/infrastructure/mdx/plugins/rehype-slug";
import { rehypeTableAccessibility } from "@/infrastructure/mdx/plugins/rehype-table-accessibility";
import { remarkBasePath } from "@/infrastructure/mdx/plugins/remark-base-path";
import { remarkDirective } from "@/infrastructure/mdx/plugins/remark-directive";
import { remarkGifPlayer } from "@/infrastructure/mdx/plugins/remark-gif-player";
import { remarkTypographyPlugin } from "@/infrastructure/mdx/plugins/remark-typography";

// ── Helpers ───────────────────────────────────────────────

/** An MDX tree holding one raw JSX <img>, as MDX parses `<img src="…" />`. */
const jsxImage = (src: string) =>
  ({
    type: "root",
    children: [
      {
        type: "mdxJsxFlowElement",
        name: "img",
        attributes: [{ type: "mdxJsxAttribute", name: "src", value: src }],
        children: [],
      },
    ],
  }) as unknown as MdastRoot;

const jsxNode = (tree: MdastRoot) =>
  tree.children[0] as unknown as {
    name: string;
    attributes: { value: string }[];
  };

const element = (
  tagName: string,
  children: Element["children"] = [],
  properties: Element["properties"] = {},
): Element => ({ type: "element", tagName, properties, children });

const text = (value: string) => ({ type: "text" as const, value });

const hast = (...children: Element[]): HastRoot => ({ type: "root", children });

const parseMarkdown = (markdown: string) =>
  unified().use(remarkParse).use(remarkDirective).parse(markdown);

afterEach(() => {
  vi.unstubAllEnvs();
});

// ── remark ────────────────────────────────────────────────

describe("remarkBasePath", () => {
  it("prefixes root-relative image paths with the GitHub Pages base path", () => {
    vi.stubEnv("PAGES_BASE_PATH", "/site");
    const tree = jsxImage("/img/photo.webp");

    remarkBasePath()(tree);

    expect(jsxNode(tree).attributes[0].value).toBe("/site/img/photo.webp");
  });

  it("leaves external images untouched", () => {
    vi.stubEnv("PAGES_BASE_PATH", "/site");
    const tree = jsxImage("https://example.org/photo.webp");

    remarkBasePath()(tree);

    expect(jsxNode(tree).attributes[0].value).toBe(
      "https://example.org/photo.webp",
    );
  });

  it("changes nothing when the site is served at the domain root", () => {
    vi.stubEnv("PAGES_BASE_PATH", "");
    const tree = jsxImage("/img/photo.webp");

    remarkBasePath()(tree);

    expect(jsxNode(tree).attributes[0].value).toBe("/img/photo.webp");
  });
});

describe("remarkGifPlayer", () => {
  it("renders animated GIFs with the GIF player", () => {
    const tree = jsxImage("/img/demo.GIF?v=2");
    remarkGifPlayer()(tree);
    expect(jsxNode(tree).name).toBe("GifPlayer");
  });

  it("keeps other images as images", () => {
    const tree = jsxImage("/img/photo.png");
    remarkGifPlayer()(tree);
    expect(jsxNode(tree).name).toBe("img");
  });
});

describe("myRemarkDirectivePlugin", () => {
  it("turns a ::: block into an alert of its type", () => {
    const tree = parseMarkdown(":::warning\nAttention\n:::");

    myRemarkDirectivePlugin()(tree);

    expect(tree.children[0].data).toEqual({
      hName: "div",
      hProperties: { className: ["alert", "alert-warning"] },
    });
  });
});

describe("remarkTypographyPlugin", () => {
  it("replaces typed symbols with typographic ones", () => {
    const tree = parseMarkdown("(c) Yeeso (R) (tm) +-");

    remarkTypographyPlugin()(tree);

    expect(JSON.stringify(tree)).toContain("© Yeeso ® ™ ±");
  });
});

// ── rehype ────────────────────────────────────────────────

describe("rehypeTableAccessibility", () => {
  const table = () =>
    element("table", [
      element("thead", [element("tr", [element("th", [text("Nom")])])]),
      element("tbody", [
        element("tr", [element("th", [text("Ada")]), element("td")]),
      ]),
    ]);

  it("gives header cells a column or row scope", () => {
    const tree = hast(table());

    rehypeTableAccessibility()(tree);

    const html = JSON.stringify(tree);
    expect(html).toContain('"scope":"col"');
    expect(html).toContain('"scope":"row"');
  });

  it("wraps a bare table in a focusable, scrollable wrapper", () => {
    const tree = hast(table());

    rehypeTableAccessibility()(tree);

    expect(tree.children[0]).toMatchObject({
      tagName: "div",
      properties: { className: ["table-wrapper"], tabIndex: 0 },
      children: [{ tagName: "table" }],
    });
  });

  it("makes an existing wrapper focusable without wrapping twice", () => {
    const tree = hast(
      element("div", [table()], { className: ["table-wrapper"] }),
    );

    rehypeTableAccessibility()(tree);

    expect(tree.children[0]).toMatchObject({
      tagName: "div",
      properties: { tabIndex: 0 },
      children: [{ tagName: "table" }],
    });
  });
});

describe("rehypeAutolinkHeadingsPlugin", () => {
  it("appends an anchor link kept out of the tab order and hidden from screen readers", async () => {
    const tree = hast(element("h2", [text("Nos actions")]));

    await unified()
      .use(rehypeSlug)
      .use(...(rehypeAutolinkHeadingsPlugin as [never, never]))
      .run(tree);

    expect((tree.children[0] as Element).children[1]).toMatchObject({
      tagName: "a",
      properties: {
        href: "#nos-actions",
        className: ["anchor"],
        ariaHidden: true,
        tabIndex: -1,
      },
    });
  });
});

describe("rehypeShikiPlugin", () => {
  it("keeps the raw code on the block, for the copy button", async () => {
    const code = 'const yeeso = "IT";';
    const tree = hast(
      element("pre", [
        element("code", [text(code)], { className: ["language-ts"] }),
      ]),
    );

    const result = await unified()
      .use(...(rehypeShikiPlugin as [never, never]))
      .run(tree);

    expect(JSON.stringify(result)).toContain(
      `"data-code":${JSON.stringify(code)}`,
    );
  });
});
