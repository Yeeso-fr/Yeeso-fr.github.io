import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import "./DirectorySupporters.css";

// TODO: Houleymatou's selection of 4 or 5 main supporters (logos, biggest
// role first), updated every six months. Placeholders until then; the
// names stay real text (not baked into an image) for accessibility.
const SUPPORTERS = [
  { name: "Mécène A", size: "lg" },
  { name: "Mécène B", size: "lg" },
  { name: "Sponsor C", size: "sm" },
  { name: "Hôte D", size: "sm" },
  { name: "Hôte E", size: "sm" },
] as const;

export const DirectorySupporters = () => (
  <section className="directory-supporters" aria-labelledby="soutiens">
    <div className="container">
      <h2 id="soutiens" className="directory-supporters__title">
        Quelques-uns de nos principaux soutiens
      </h2>
      <ul className="directory-supporters__logos">
        {SUPPORTERS.map(({ name, size }) => (
          <li
            key={name}
            className={`directory-supporters__logo directory-supporters__logo--${size}`}
          >
            {name}
          </li>
        ))}
      </ul>
      <div className="directory-supporters__cta">
        <p>Votre entreprise souhaite soutenir Yeeso ?</p>
        <StyledLink href="/contact" filled brandColor="mint">
          Nous soutenir
        </StyledLink>
      </div>
    </div>
  </section>
);
