import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import {
  faBluesky,
  faCodepen,
  faDev,
  faDiscord,
  faGithub,
  faLinkedin,
  faMastodon,
  faMedium,
} from "@fortawesome/free-brands-svg-icons";
import {
  faArrowRightLong,
  faCheck,
  faCopy,
  faEnvelope,
  faGlobe,
  faMagnifyingGlass,
  faPlay,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type React from "react";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";

// Curated subset actually used across the site, keyed by name for the MDX
// `?icon=` param. Avoid `import * as` from FontAwesome packages here: it
// pulls the full 1000+/500+ icon set into every page's bundle.
const allIcons: Record<string, IconProp> = {
  faArrowRightLong,
  faBluesky,
  faCheck,
  faCodepen,
  faCopy,
  faDev,
  faDiscord,
  faEnvelope,
  faGithub,
  faGlobe,
  faLinkedin,
  faMagnifyingGlass,
  faMastodon,
  faMedium,
  faPlay,
};

const BASE = "https://local.test";
const STYLE_PARAMS = ["bordered", "reversed", "iconOnly", "icon"];

/** `?icon=github` or `?icon=faGithub` → the matching icon, if listed above. */
function iconFrom(name: string | null): React.ReactNode {
  if (!name) return undefined;
  const faName = name.startsWith("fa")
    ? name
    : `fa${name.charAt(0).toUpperCase()}${name.slice(1)}`;
  const icon = allIcons[faName];
  return icon && <FontAwesomeIcon icon={icon} />;
}

/**
 * Markdown links pick their StyledLink look from query parameters
 * (`[Lien](/page?bordered&icon=github)`), which are then removed.
 */
function readLinkStyle(href: string) {
  const url = new URL(href, BASE);
  const style = {
    bordered: url.searchParams.has("bordered"),
    reversed: url.searchParams.has("reversed"),
    iconOnly: url.searchParams.has("iconOnly"),
    icon: iconFrom(url.searchParams.get("icon")),
  };
  for (const param of STYLE_PARAMS) url.searchParams.delete(param);
  const isUrl = href.startsWith("http") || href.startsWith("/");
  return { ...style, href: isUrl ? url.toString().replace(BASE, "") : href };
}

/** The link's look, or none when its address cannot be parsed. */
function safeLinkStyle(href: string) {
  try {
    return readLinkStyle(href);
  } catch {
    return { href };
  }
}

export const MdxAnchor = ({
  href,
  children,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
  if (!href) return <a {...props}>{children}</a>;
  return (
    <StyledLink {...safeLinkStyle(href)} {...props}>
      {children}
    </StyledLink>
  );
};
