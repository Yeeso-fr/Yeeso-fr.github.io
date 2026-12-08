import { faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { faLocationDot, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { forwardRef } from "react";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import {
  type DirectoryEntry,
  roleLabel,
  sortedRoles,
} from "@/usecases/directory-filters";
import { DirectoryAvatar } from "./DirectoryAvatar";

type DirectoryProfileProps = {
  entry?: DirectoryEntry;
  onClose: () => void;
};

/** "Lyon · Chez Yeeso depuis 2021", either part when the other is missing. */
const PlaceAndYear = ({
  city,
  since,
}: Pick<DirectoryEntry, "city" | "since">) => {
  const parts = [
    city && (
      <span key="city">
        <FontAwesomeIcon icon={faLocationDot} aria-hidden /> {city}
      </span>
    ),
    since && <span key="since">Chez Yeeso depuis {since}</span>,
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return (
    <p className="directory-profile__meta">
      {parts.flatMap((part, index) => (index > 0 ? [" · ", part] : [part]))}
    </p>
  );
};

const ProfileHead = ({ entry }: { entry: DirectoryEntry }) => (
  <div className="directory-profile__head">
    <DirectoryAvatar entry={entry} size="lg" />
    <div>
      <h2 id="directory-profile-name" className="directory-profile__name">
        {entry.name}
      </h2>
      {entry.job && <p className="directory-profile__meta">{entry.job}</p>}
      <PlaceAndYear city={entry.city} since={entry.since} />
    </div>
  </div>
);

const Why = ({ entry }: { entry: DirectoryEntry }) =>
  entry.why ? (
    <>
      <h3 className="directory-profile__subtitle">
        {entry.kind === "personne"
          ? "Pourquoi je soutiens Yeeso"
          : "Pourquoi nous soutenons Yeeso"}
      </h3>
      <p>{entry.why}</p>
    </>
  ) : null;

const ProfileContent = ({ entry }: { entry: DirectoryEntry }) => (
  <div className="directory-profile__content">
    <form method="dialog">
      <button type="submit" className="directory-profile__close">
        <FontAwesomeIcon icon={faXmark} aria-hidden />
        <span className="sr-only">Fermer</span>
      </button>
    </form>
    <ProfileHead entry={entry} />
    <Why entry={entry} />

    <h3 className="directory-profile__subtitle">Rôles</h3>
    <ul className="directory-profile__roles">
      {sortedRoles(entry).map((role) => (
        <li key={role.role} className="directory-profile__role">
          {roleLabel(role)}
        </li>
      ))}
    </ul>

    {entry.linkedin && (
      <StyledLink href={entry.linkedin} bordered>
        <FontAwesomeIcon icon={faLinkedin} aria-hidden />
        Voir le profil LinkedIn
      </StyledLink>
    )}
  </div>
);

/**
 * Profile detail, in a native modal <dialog>: focus is trapped inside,
 * Escape closes it, and focus goes back to the card that opened it.
 */
export const DirectoryProfile = forwardRef<
  HTMLDialogElement,
  DirectoryProfileProps
>(({ entry, onClose }, ref) => (
  <dialog
    ref={ref}
    className="directory-profile"
    aria-labelledby="directory-profile-name"
    onClose={onClose}
  >
    {entry && <ProfileContent entry={entry} />}
  </dialog>
));
DirectoryProfile.displayName = "DirectoryProfile";
