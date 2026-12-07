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
    {entry && (
      <div className="directory-profile__content">
        <form method="dialog">
          <button type="submit" className="directory-profile__close">
            <FontAwesomeIcon icon={faXmark} aria-hidden />
            <span className="sr-only">Fermer</span>
          </button>
        </form>
        <div className="directory-profile__head">
          <DirectoryAvatar entry={entry} size="lg" />
          <div>
            <h2 id="directory-profile-name" className="directory-profile__name">
              {entry.name}
            </h2>
            {entry.job && (
              <p className="directory-profile__meta">{entry.job}</p>
            )}
            {(entry.city || entry.since) && (
              <p className="directory-profile__meta">
                {entry.city && (
                  <>
                    <FontAwesomeIcon icon={faLocationDot} aria-hidden />{" "}
                    {entry.city}
                  </>
                )}
                {entry.city && entry.since && " · "}
                {entry.since && `Chez Yeeso depuis ${entry.since}`}
              </p>
            )}
          </div>
        </div>

        {entry.why && (
          <>
            <h3 className="directory-profile__subtitle">
              {entry.kind === "personne"
                ? "Pourquoi je soutiens Yeeso"
                : "Pourquoi nous soutenons Yeeso"}
            </h3>
            <p>{entry.why}</p>
          </>
        )}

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
    )}
  </dialog>
));
DirectoryProfile.displayName = "DirectoryProfile";
