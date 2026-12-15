import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import clsx from "clsx";

type IconProps = {
  /** A Font Awesome icon, e.g. `faPlay` from `@fortawesome/free-solid-svg-icons`. */
  icon: IconDefinition;
  className?: string;
};

/**
 * A Font Awesome icon, drawn straight from its definition: the same SVG as
 * `FontAwesomeIcon`, without shipping `@fortawesome/fontawesome-svg-core`
 * (about 90 KB) to the browser. Always decorative (`aria-hidden`): give the
 * control a text label, visible or `sr-only`.
 */
export const Icon = ({ icon, className }: IconProps) => {
  const [width, height, , , path] = icon.icon;
  const paths = Array.isArray(path) ? path : [path];
  return (
    <svg
      data-prefix={icon.prefix}
      data-icon={icon.iconName}
      className={clsx("svg-inline--fa", `fa-${icon.iconName}`, className)}
      role="img"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      {paths.map((d) => (
        <path key={d} fill="currentColor" d={d} />
      ))}
    </svg>
  );
};
