import { faPlay } from "@fortawesome/free-solid-svg-icons";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon } from "../Icon";

describe("Icon", () => {
  it("draws the Font Awesome path in its own box, hidden from assistive tech", () => {
    const { container } = render(<Icon icon={faPlay} className="extra" />);
    const svg = container.querySelector("svg");
    const [width, height, , , path] = faPlay.icon;
    expect(svg).toHaveAttribute("viewBox", `0 0 ${width} ${height}`);
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveClass("svg-inline--fa", "fa-play", "extra");
    expect(svg?.querySelector("path")).toHaveAttribute("d", String(path));
  });

  it("draws every layer of a multi-path icon", () => {
    const layered = {
      ...faPlay,
      icon: [10, 20, [], "f000", ["M0 0", "M1 1"]] as typeof faPlay.icon,
    };
    const { container } = render(<Icon icon={layered} />);
    expect(container.querySelectorAll("path")).toHaveLength(2);
  });
});
