import { faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import "./BookEndorsementSection.css";

const basePath = process.env.PAGES_BASE_PATH ?? "";

const ELISABETH_MORENO_LINKEDIN_URL =
  "https://www.linkedin.com/in/elisabeth-s-moreno/";

const CREDENTIALS = [
  "Ministre de l'égalité femmes-hommes 2020-2022",
  "Présidente de la Fondation Femmes@Numérique",
  "Présidente du CA de Ring Capital et Ring Africa",
  "Présidente de La Puissance du Lien",
] as const;

export const BookEndorsementSection = () => {
  return (
    <section className="book-endorsement-section" id="signataires">
      <div className="container">
        <span className="section-eyebrow">Signataires</span>
        <h2 className="book-endorsement-section__title">
          #techForAll : elles soutiennent le livre Yeeso
        </h2>
        <p className="book-endorsement-section__lead">
          Des personnalités engagées pour la mixité dans la tech ont accepté
          d'être signataires du livre Yeeso. Parmi elles, Élisabeth Moreno.
        </p>

        <figure className="book-endorsement">
          <blockquote className="book-endorsement__quote">
            <p>
              « Un monde digital sans les femmes, c'est comme une IA sans
              données : inefficace et incomplète. Il est urgent de reprogrammer
              le système. »
            </p>
          </blockquote>
          <img
            className="book-endorsement__photo"
            src={`${basePath}/img/photos/elisabeth-moreno.webp`}
            alt=""
            width={890}
            height={1350}
          />
          <figcaption className="book-endorsement__author">
            <span className="book-endorsement__identity">
              <span className="book-endorsement__name">Élisabeth Moreno</span>
              <span className="book-endorsement__role">
                Signataire du livre #techForAll
              </span>
            </span>
            <StyledLink
              href={ELISABETH_MORENO_LINKEDIN_URL}
              iconOnly
              ariaLabel="Voir le profil LinkedIn d'Élisabeth Moreno"
            >
              <FontAwesomeIcon icon={faLinkedin} aria-hidden />
            </StyledLink>
          </figcaption>
        </figure>

        <div className="book-endorsement__credentials">
          <h3 className="book-endorsement__credentials-title">
            Ses engagements
          </h3>
          <ul>
            {CREDENTIALS.map((credential) => (
              <li key={credential}>{credential}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
