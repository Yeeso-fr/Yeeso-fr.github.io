import { faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { BUREAU, SQUAD_LEADERS } from "@/config/team";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import "./AboutTeamSection.css";

export const AboutTeamSection = () => {
  return (
    <section className="about-team-section" id="equipe" tabIndex={-1}>
      <div className="container">
        <span className="section-eyebrow">Notre équipe</span>
        <h2 className="about-team-section__title">
          Une équipe engagée, partout en France
        </h2>
        <p className="about-team-section__lead">
          Houleymatou, fondatrice et directrice générale de l'association, est
          salariée depuis avril 2026. Elle est épaulée dans le développement de
          Yeeso par 4 membres du Bureau, 9 Leaders de Squads et 8 Leaders
          d'antennes, ainsi que par une quinzaine de bénévoles.
        </p>

        <h3 className="about-team-section__subtitle">
          Le Bureau : paritaire, des profils complémentaires
        </h3>
        <ul className="about-team-section__bureau">
          {BUREAU.map((member) => (
            <li className="about-team-card" key={member.name}>
              <span className="about-team-card__role">{member.role}</span>
              <p className="about-team-card__name">{member.name}</p>
              <p className="about-team-card__job">{member.job}</p>
              <StyledLink
                href={member.linkedin}
                iconOnly
                ariaLabel={`Voir le profil LinkedIn de ${member.name}`}
                className="about-team-card__linkedin"
              >
                <FontAwesomeIcon icon={faLinkedin} aria-hidden />
              </StyledLink>
            </li>
          ))}
        </ul>

        <h3 className="about-team-section__subtitle">9 Leaders de Squads</h3>
        <dl className="about-team-list">
          {SQUAD_LEADERS.map((leader) => (
            <div key={leader.domain}>
              <dt>{leader.domain}</dt>
              <dd>
                <StyledLink
                  href={leader.linkedin}
                  ariaLabel={`Voir le profil LinkedIn de ${leader.name}`}
                >
                  {leader.name}
                </StyledLink>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
