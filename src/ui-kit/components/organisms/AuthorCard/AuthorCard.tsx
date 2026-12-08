import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBluesky,
  faCodepen,
  faDev,
  faGithub,
  faLinkedin,
  faMastodon,
  faMedium,
} from "@fortawesome/free-brands-svg-icons";
import { faArrowRightLong, faGlobe } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { Avatar } from "@/ui-kit/components/atoms/Avatar/Avatar";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import "./AuthorCard.css";
import type React from "react";

export interface AuthorCardData {
  name: string;
  slug: string;
  avatar: string;
  pronouns?: string;
  website?: string;
  bluesky?: string;
  mastodon?: string;
  github?: string;
  linkedin?: string;
  medium?: string;
  devto?: string;
  codepen?: string;
  bio?: React.ReactNode;
}

interface AuthorCardProps {
  author: AuthorCardData;
  variant?: "default" | "mini";
  /** Heading level for the author's name — "h1" when this card is the page's main heading. */
  headingLevel?: "h1" | "h2" | "h3";
}

type SocialNetwork = keyof Pick<
  AuthorCardData,
  | "website"
  | "bluesky"
  | "mastodon"
  | "github"
  | "linkedin"
  | "medium"
  | "devto"
  | "codepen"
>;

/** In display order. */
const SOCIAL_NETWORKS: {
  key: SocialNetwork;
  icon: IconDefinition;
  label: string;
}[] = [
  { key: "website", icon: faGlobe, label: "le site web" },
  { key: "bluesky", icon: faBluesky, label: "le profil Bluesky" },
  { key: "mastodon", icon: faMastodon, label: "le profil Mastodon" },
  { key: "github", icon: faGithub, label: "le profil GitHub" },
  { key: "linkedin", icon: faLinkedin, label: "le profil LinkedIn" },
  { key: "medium", icon: faMedium, label: "le profil Medium" },
  { key: "devto", icon: faDev, label: "le profil dev.to" },
  { key: "codepen", icon: faCodepen, label: "le profil CodePen" },
];

/** The networks the author gave a link for, with that link. */
const socialLinksOf = (author: AuthorCardData) =>
  SOCIAL_NETWORKS.flatMap((network) => {
    const href = author[network.key];
    return href ? [{ ...network, href }] : [];
  });

const SocialLinks = ({ author }: { author: AuthorCardData }) => (
  <ul className="author-card__socials">
    {socialLinksOf(author).map(({ key, href, icon, label }) => (
      <li key={key}>
        <StyledLink
          href={href}
          iconOnly
          icon={<FontAwesomeIcon icon={icon} aria-hidden />}
          ariaLabel={`Voir ${label} de ${author.name}`}
          target="_blank"
        />
      </li>
    ))}
  </ul>
);

const MiniAuthorCard = ({ author }: { author: AuthorCardData }) => (
  <article className="author-card author-card--mini">
    <Link href={`/authors/${author.slug}`} className="author-card__link">
      <Avatar
        src={author.avatar}
        alt=""
        size={120}
        className="author-card__avatar"
        border
      />
      <span className="author-card__name">{author.name}</span>
    </Link>
  </article>
);

const FullAuthorCard = ({
  author,
  headingLevel: Heading,
}: {
  author: AuthorCardData;
  headingLevel: "h1" | "h2" | "h3";
}) => (
  <article className="author-card framed-four-corners">
    <div className="author-card__header">
      <Avatar
        src={author.avatar}
        alt=""
        size={80}
        className="author-card__avatar"
        border
      />

      <div className="author-card__info">
        <div className="author-card__name-row">
          <Heading className="author-card__name">{author.name}</Heading>

          {author.pronouns && (
            <span className="author-card__pronouns">({author.pronouns})</span>
          )}
        </div>

        <SocialLinks author={author} />
      </div>
    </div>

    {author.bio && <div className="author-card__bio">{author.bio}</div>}

    <div className="author-card__footer">
      <StyledLink href={`/authors/${author.slug}`} bordered>
        Voir ses publications <FontAwesomeIcon icon={faArrowRightLong} />
      </StyledLink>
    </div>
  </article>
);

export const AuthorCard = ({
  author,
  variant = "default",
  headingLevel = "h3",
}: AuthorCardProps) =>
  variant === "mini" ? (
    <MiniAuthorCard author={author} />
  ) : (
    <FullAuthorCard author={author} headingLevel={headingLevel} />
  );
