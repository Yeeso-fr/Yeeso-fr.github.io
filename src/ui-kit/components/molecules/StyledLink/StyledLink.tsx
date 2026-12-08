import { clsx } from "clsx";
import Link from "next/link";
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";
import {
  BRAND_COLORS,
  type BrandColorName,
} from "@/ui-kit/styles/theme/brandColors";
import "./StyledLink.css";

type Appearance = {
  bordered?: boolean;
  reversed?: boolean;
  iconOnly?: boolean;
  filled?: boolean;
  /** Fill color, picked from the Yeeso brand chart — only applies when `filled`. Defaults to "primary" (blue). Named `brandColor` (not `color`) to avoid colliding with the native, deprecated anchor `color` attribute. */
  brandColor?: BrandColorName;
  /** Fill with an arbitrary CSS color instead of a brand-chart `brandColor` — only applies when `filled`. */
  customColor?: string;
  /** Text color paired with `customColor` (ignored otherwise). Defaults to white. */
  customTextColor?: string;
};

export type StyledLinkProps = Appearance & {
  href: string;
  children?: ReactNode;
  className?: string;
  ariaLabel?: string;
  icon?: ReactNode;
} & ComponentPropsWithoutRef<typeof Link>;

const defaultTarget = (href: string) =>
  href.startsWith("http") ? "_blank" : undefined;

/** External links open in a new tab, without giving it access to this one. */
function linkTarget(href: string, target = defaultTarget(href), rel?: string) {
  const isNewTab = target === "_blank";
  return {
    target,
    rel: rel ?? (isNewTab ? "noopener noreferrer" : undefined),
    isNewTab,
  };
}

function fillColors({ brandColor, customColor, customTextColor }: Appearance) {
  if (customColor) {
    return {
      background: customColor,
      foreground: customTextColor ?? "var(--color-light)",
    };
  }
  return brandColor ? BRAND_COLORS[brandColor] : undefined;
}

/** The fill colors, as the CSS variables StyledLink.css reads. */
function fillStyle(appearance: Appearance, style?: CSSProperties) {
  const fill = appearance.filled ? fillColors(appearance) : undefined;
  if (!fill) return style;
  return {
    "--styled-link-fill": fill.background,
    "--styled-link-fill-fg": fill.foreground,
    ...style,
  } as CSSProperties;
}

const modifiers = ({ bordered, reversed, iconOnly, filled }: Appearance) => ({
  "styled-link--bordered": bordered,
  "styled-link--reversed": reversed,
  "styled-link--icon": iconOnly,
  "styled-link--filled": filled,
});

/** Screen-reader details and the decorative icon, after the link text. */
const LinkSuffix = ({
  ariaLabel,
  isNewTab,
  icon,
}: {
  ariaLabel?: string;
  isNewTab: boolean;
  icon?: ReactNode;
}) => (
  <>
    {ariaLabel && <span className="sr-only">&nbsp;{ariaLabel}</span>}
    {isNewTab && (
      <span className="sr-only">&nbsp;(ouvre un nouvel onglet)</span>
    )}
    {icon && (
      <span className="styled-link--icon" aria-hidden="true">
        {icon}
      </span>
    )}
  </>
);

export const StyledLink = ({
  href,
  children,
  bordered,
  reversed,
  iconOnly,
  filled,
  brandColor,
  customColor,
  customTextColor,
  className,
  ariaLabel,
  icon,
  style,
  target,
  rel,
  ...props
}: StyledLinkProps) => {
  const appearance = {
    bordered,
    reversed,
    iconOnly,
    filled,
    brandColor,
    customColor,
    customTextColor,
  };
  const link = linkTarget(href, target, rel);

  return (
    <Link
      href={href}
      className={clsx("styled-link", modifiers(appearance), className)}
      style={fillStyle(appearance, style)}
      target={link.target}
      rel={link.rel}
      {...props}
    >
      {children}
      <LinkSuffix ariaLabel={ariaLabel} isNewTab={link.isNewTab} icon={icon} />
    </Link>
  );
};
