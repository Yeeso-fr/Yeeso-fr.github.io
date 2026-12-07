import {
  faChalkboardUser,
  faMicrophoneLines,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  CONFERENCE_HALL_URL,
  MASTERCLASS_PROPOSAL_URL,
} from "@/config/social-links";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import "./EventsSpeakSection.css";

export const EventsSpeakSection = () => {
  return (
    <section
      className="events-speak-section"
      id="prendre-la-parole"
      aria-labelledby="events-speak-title"
    >
      <div className="container">
        <span className="section-eyebrow">Prendre la parole</span>
        <h2 id="events-speak-title" className="events-section__title">
          Partagez votre expertise
        </h2>
        <p className="events-section__lead">
          Nos événements donnent la parole aux femmes et minorités de genre de
          la tech. Première prise de parole ou habituée des scènes, vous êtes la
          bienvenue.
        </p>

        <div className="events-speak-section__cards">
          <article className="events-speak-card events-speak-card--purple">
            <FontAwesomeIcon
              icon={faMicrophoneLines}
              className="events-speak-card__icon"
              aria-hidden
            />
            <h3 className="events-speak-card__title">Devenir speakeuse</h3>
            <p className="events-speak-card__description">
              Nos appels à oratrices et orateurs sont publiés sur Conference
              Hall : proposez un sujet pour nos prochains IT Women Talks.
            </p>
            <StyledLink href={CONFERENCE_HALL_URL} bordered>
              Voir nos appels sur Conference Hall
            </StyledLink>
          </article>

          <article className="events-speak-card events-speak-card--green">
            <FontAwesomeIcon
              icon={faChalkboardUser}
              className="events-speak-card__icon"
              aria-hidden
            />
            <h3 className="events-speak-card__title">
              Proposer une masterclass
            </h3>
            <p className="events-speak-card__description">
              Vous souhaitez animer une masterclass ? Proposez-la à la Squad
              Animation en ouvrant une demande sur GitHub (compte GitHub
              nécessaire).
            </p>
            <StyledLink href={MASTERCLASS_PROPOSAL_URL} bordered>
              Proposer une masterclass
            </StyledLink>
          </article>
        </div>
      </div>
    </section>
  );
};
