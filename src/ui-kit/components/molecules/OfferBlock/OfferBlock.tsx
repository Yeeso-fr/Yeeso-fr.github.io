import { clsx } from "clsx";
import type { ReactNode } from "react";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import "./OfferBlock.css";

export type OfferBlockProps = {
  kicker: string;
  title: string;
  description: ReactNode;
  bulletsIntro?: string;
  bullets?: ReactNode[];
  idealFor?: ReactNode;
  valorisation?: ReactNode;
  trainer?: ReactNode;
  extra?: ReactNode;
  ctaLabel: string;
  ctaHref: string;
  modifier?: string;
};

const Bullets = ({
  intro,
  bullets,
}: {
  intro?: string;
  bullets: ReactNode[];
}) => (
  <>
    {intro && <p className="offer-block__bullets-intro">{intro}</p>}
    <ul className="offer-block__bullets">
      {bullets.map((bullet, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: bullets are static, order-stable content
        <li key={index}>{bullet}</li>
      ))}
    </ul>
  </>
);

const Meta = ({ label, children }: { label: string; children: ReactNode }) =>
  children ? (
    <p className="offer-block__meta">
      <strong>{label} :</strong> {children}
    </p>
  ) : null;

const OfferCta = ({
  href,
  label,
  modifier,
}: {
  href: string;
  label: string;
  modifier?: string;
}) => (
  <StyledLink
    href={href}
    filled
    // The green CTA reads fine on every card color except the block's own
    // green variant, where a light-green button on a light-green background
    // has no visible contour — switch to the navy fill there instead.
    brandColor={modifier === "offer-block--green" ? undefined : "mint"}
    className="offer-block__cta"
  >
    {label}
  </StyledLink>
);

export const OfferBlock = ({
  kicker,
  title,
  description,
  bulletsIntro,
  bullets = [],
  idealFor,
  valorisation,
  trainer,
  extra,
  ctaLabel,
  ctaHref,
  modifier,
}: OfferBlockProps) => (
  <article className={clsx("offer-block", modifier)}>
    <p className="offer-block__kicker">{kicker}</p>
    <h3 className="offer-block__title">{title}</h3>
    <p className="offer-block__description">{description}</p>

    {bullets.length > 0 && <Bullets intro={bulletsIntro} bullets={bullets} />}

    <Meta label="Idéal pour">{idealFor}</Meta>
    <Meta label="Valorisation">{valorisation}</Meta>

    {trainer && <p className="offer-block__trainer">{trainer}</p>}

    {extra}

    <OfferCta href={ctaHref} label={ctaLabel} modifier={modifier} />
  </article>
);
