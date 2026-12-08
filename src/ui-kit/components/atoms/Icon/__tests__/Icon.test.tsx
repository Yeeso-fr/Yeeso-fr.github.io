import { faPlay } from "@fortawesome/free-solid-svg-icons";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon } from "../Icon";

const [width, height, , , path] = faPlay.icon;
const svgOf = (ui: React.ReactElement) =>
  render(ui).container.querySelector("svg");

describe("Icon", () => {
  it("draws the Font Awesome path", () => {
    expect(
      svgOf(<Icon icon={faPlay} />)?.querySelector("path"),
    ).toHaveAttribute("d", String(path));
  });

  it("sizes the drawing to the icon's own box", () => {
    expect(svgOf(<Icon icon={faPlay} />)).toHaveAttribute(
      "viewBox",
      `0 0 ${width} ${height}`,
    );
  });

  it("is hidden from assistive technologies", () => {
    expect(svgOf(<Icon icon={faPlay} />)).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("keeps Font Awesome's classes, plus the given one", () => {
    expect(svgOf(<Icon icon={faPlay} className="extra" />)).toHaveClass(
      "svg-inline--fa",
      "fa-play",
      "extra",
    );
  });

  it("draws every layer of a multi-path icon", () => {
    const layered = {
      ...faPlay,
      icon: [10, 20, [], "f000", ["M0 0", "M1 1"]] as typeof faPlay.icon,
    };
    expect(
      svgOf(<Icon icon={layered} />)?.querySelectorAll("path"),
    ).toHaveLength(2);
  });
});
