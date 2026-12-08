import { ANTENNA_LEADERS } from "@/config/antenna-leaders";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import "./AboutAntennasSection.css";

const basePath = process.env.PAGES_BASE_PATH ?? "";

const CITIES = new Intl.ListFormat("fr", { type: "conjunction" }).format(
  ANTENNA_LEADERS.map((leader) => leader.city),
);

export const AboutAntennasSection = () => {
  return (
    <section className="about-antennas-section" id="antennes" tabIndex={-1}>
      <div className="container">
        <span className="section-eyebrow">Nos antennes</span>
        <h2 className="about-antennas-section__title">Partout en France</h2>
        <p className="about-antennas-section__lead">
          Chaque antenne est portée localement par une Leader, avec le soutien
          du Bureau et des Leaders de Squads.
        </p>

        <div className="about-antennas-section__content">
          <dl className="about-antennas-section__list">
            {ANTENNA_LEADERS.map((leader) => (
              <div key={leader.city}>
                <dt>{leader.city}</dt>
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

          <img
            className="about-antennas-section__map"
            src={`${basePath}/img/carte-antennes.webp`}
            srcSet={`${basePath}/img/carte-antennes-sm.webp 744w, ${basePath}/img/carte-antennes.webp 840w`}
            sizes="(min-width: 768px) 420px, 90vw"
            alt={`Carte de France situant les antennes de Yeeso : ${CITIES}.`}
            width={840}
            height={776}
          />
        </div>
      </div>
    </section>
  );
};
