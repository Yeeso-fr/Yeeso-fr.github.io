import { PARTNERS, type Partner } from "@/config/partners";
import { basePath } from "@/config/site";
import { Ticker } from "@/ui-kit/components/molecules/Ticker/Ticker";
import "./PartnersSection.css";

const PartnerLogo = ({ partner }: { partner: Partner }) => {
  const image = (
    <span className="partners-list__item">
      <img
        src={`${basePath}/img/logos/${partner.logo}`}
        alt={partner.name}
        width={partner.width}
        height={partner.height}
      />
    </span>
  );

  // Ticker items are decorative (see the sr-only list below for the
  // accessible version), so any link here must stay out of tab order —
  // aria-hidden on the ticker hides it from assistive tech but doesn't
  // by itself stop keyboard focus from landing on it.
  return partner.href ? (
    <a
      href={partner.href}
      tabIndex={-1}
      target="_blank"
      rel="noopener noreferrer"
    >
      {image}
    </a>
  ) : (
    image
  );
};

export const PartnersSection = () => {
  return (
    <section className="partners-section" id="partenaires" tabIndex={-1}>
      <div className="container">
        <span className="section-eyebrow">Nos partenaires</span>
        <h2 className="partners-section__title">Ils collaborent avec Yeeso</h2>
      </div>

      {/* main > section has its own horizontal padding, so break out of it
          to let the ticker band span the full page width. */}
      <div className="partners-section__ticker">
        <Ticker
          items={PARTNERS.map((partner) => (
            <PartnerLogo partner={partner} key={partner.name} />
          ))}
        />
      </div>

      <ul className="sr-only">
        {PARTNERS.map((partner) => (
          <li key={partner.name}>{partner.name}</li>
        ))}
      </ul>
    </section>
  );
};
