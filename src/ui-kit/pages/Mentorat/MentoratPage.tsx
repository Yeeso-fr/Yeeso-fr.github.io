import { CONTACT_EMAIL } from "@/config/social-links";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import { PageHeader } from "@/ui-kit/components/templates/PageHeader/PageHeader";
import "./MentoratPage.css";

// The booking tool is being replaced (Huoltu removed on 15 December 2026):
// meanwhile, mentoring appointments go through the contact email.
export const MentoratPage = () => {
  return (
    <>
      <PageHeader title="Mentorat" />
      <main id="maincontent" tabIndex={-1} className="main">
        <section className="mentorat-page__intro">
          <div className="container">
            <p>
              Notre nouvel outil de réservation de mentorat arrive bientôt. En
              attendant, écrivez-nous pour prendre rendez-vous avec votre
              mentor·e : nous vous proposons un créneau.
            </p>
            <StyledLink
              href={`mailto:${CONTACT_EMAIL}?subject=Rendez-vous%20de%20mentorat`}
              filled
              brandColor="mint"
            >
              Demander un rendez-vous de mentorat
            </StyledLink>
          </div>
        </section>
      </main>
    </>
  );
};
