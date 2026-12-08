import type { ReactNode } from "react";
import {
  BOOK_HELLOASSO_URL,
  CONTACT_EMAIL,
  HELLOASSO_URL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  MEETUP_URL,
  PARTNERSHIP_EMAIL,
  TIKTOK_URL,
  YOUTUBE_URL,
} from "@/config/social-links";
import { BookPurchaseLinks } from "@/ui-kit/components/molecules/BookPurchaseLinks/BookPurchaseLinks";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";

/** Questions and answers of the FAQ, in display order. */
export const FAQ_ITEMS: { question: string; answer: ReactNode }[] = [
  {
    question: "Comment adhérer et rejoindre le réseau ?",
    answer: (
      <>
        <p>
          Plusieurs formules d'adhésion vous sont proposées selon votre souhait
          d'engagement. Une fois votre adhésion effectuée, vous recevrez un
          message automatique pour vous inscrire dans le réseau IT Women
          Network, sur nos différents canaux d'échange, de networking et
          d'entraide, mixtes ou non mixtes.
        </p>
        <StyledLink href="/nous-rejoindre" filled brandColor="mint">
          Adhérer à Yeeso
        </StyledLink>
      </>
    ),
  },
  {
    question: "Comment intervenir dans les écoles ?",
    answer: (
      <>
        <p>
          De la maternelle aux études supérieures, de nombreuses interventions
          sont possibles selon vos souhaits et sensibilités : éveil à l'équité
          femme-homme, déconstruction des préjugés de genre, atelier de
          cartographie des métiers de l'IT, échanges avec les jeunes,
          présentation de votre métier.
        </p>
        <div className="faq-item__actions">
          <StyledLink href="/education" bordered>
            Découvrir nos actions à l'école
          </StyledLink>
          <StyledLink href={`mailto:${CONTACT_EMAIL}`} filled brandColor="mint">
            Écrire à l'équipe Éducation
          </StyledLink>
        </div>
      </>
    ),
  },
  {
    question: "Comment être mentor·e et/ou mentoré·e ?",
    answer: (
      <>
        <p>
          Étudiant·es, personnes en reconversion, professionnel·les : pour
          rejoindre notre cercle de mentorat, que vous soyez bénéficiaire ou
          mentor·e, notre équipe dédiée vous accueille et vous guide dans vos
          démarches.
        </p>
        <div className="faq-item__actions">
          <StyledLink href="/reseau" bordered>
            Découvrir le réseau
          </StyledLink>
          <StyledLink href={`mailto:${CONTACT_EMAIL}`} filled brandColor="mint">
            Rejoindre le mentorat
          </StyledLink>
        </div>
      </>
    ),
  },
  {
    question: "Comment participer à nos conférences ?",
    answer: (
      <>
        <p>
          <strong>Pour être speakeuse :</strong> vous êtes une femme de la tech
          et souhaitez informer, instruire, témoigner, sensibiliser... Les IT
          Women Talks de Yeeso constituent un lieu privilégié pour la prise de
          parole, à Lyon, Nantes, Rennes, Lille, Paris, Toulouse et bientôt
          Poitiers et Strasbourg : nos responsables d'antennes vous réservent le
          meilleur accueil !
        </p>
        <p>
          <strong>Pour assister à nos conférences</strong> IT Women Talks,
          ouvertes à un public mixte, en tant que spectateur·ice : l'inscription
          s'effectue sur la plateforme Meetup.
        </p>
        <div className="faq-item__actions">
          <StyledLink href={`mailto:${CONTACT_EMAIL}`} bordered>
            Candidater comme speakeuse
          </StyledLink>
          <StyledLink href={MEETUP_URL} filled brandColor="mint">
            Voir nos événements sur Meetup
          </StyledLink>
        </div>
      </>
    ),
  },
  {
    question: "Comment soutenir Yeeso ?",
    answer: (
      <>
        <p>
          Selon vos envies, vos moyens et votre désir d'engagement, le choix est
          diversifié : adhérer, faire un don, soutenir la diffusion de notre
          livre, ou devenir bénévole : vous êtes la/le bienvenu·e, quelle que
          soit votre envie d'aider.
        </p>
        <div className="faq-item__actions">
          <StyledLink href="/nous-rejoindre" filled brandColor="mint">
            Adhérer à Yeeso
          </StyledLink>
          <StyledLink href={HELLOASSO_URL} bordered>
            Faire un don
          </StyledLink>
          <StyledLink href={BOOK_HELLOASSO_URL} bordered>
            Soutenir la diffusion du livre
          </StyledLink>
          <StyledLink href="/contact" bordered>
            Devenir bénévole
          </StyledLink>
        </div>
      </>
    ),
  },
  {
    question: "Comment candidater pour être entreprise partenaire ?",
    answer: (
      <>
        <p>
          Votre entreprise a fait le choix de la mixité et vous souhaitez passer
          à l'action ou aller plus loin ? En tant que partenaire, vous occupez
          une position privilégiée lors des prises de parole de Yeeso au sein de
          la communauté tech, tout en soutenant nos événements (sponsoring, prêt
          de locaux, de matériel...) ou en les co-construisant à travers
          certaines de nos prestations : conférences et tables rondes,
          interventions au sein de vos équipes autour de la mixité, formation de
          vos encadrant·es aux enjeux de la mixité...
        </p>
        <div className="faq-item__actions">
          <StyledLink href="/entreprises" bordered>
            Découvrir notre offre entreprises
          </StyledLink>
          <StyledLink
            href={`mailto:${PARTNERSHIP_EMAIL}`}
            filled
            brandColor="mint"
          >
            Devenir partenaire
          </StyledLink>
        </div>
      </>
    ),
  },
  {
    question: "Comment être entreprise mécène de Yeeso ?",
    answer: (
      <>
        <p>
          Vous soutenez les actions de Yeeso et souhaitez contribuer à son
          financement ? Contactez-nous pour que nous vous présentions nos offres
          de mécénat.
        </p>
        <StyledLink
          href={`mailto:${PARTNERSHIP_EMAIL}`}
          filled
          brandColor="mint"
        >
          Découvrir nos offres de mécénat
        </StyledLink>
      </>
    ),
  },
  {
    question:
      "Comment se procurer le livre Yeeso et/ou l'offrir à un·e jeune ?",
    answer: (
      <>
        <p>
          Notre livre est destiné aux jeunes, aux femmes en reconversion, aux
          expert·es de l'IT et à toutes celles et ceux qui se sentent
          concerné·es par les enjeux d'une tech plus équitable et plus
          inclusive.
        </p>
        <div className="faq-item__actions">
          <BookPurchaseLinks />
        </div>
      </>
    ),
  },
  {
    question: "Nous suivre au quotidien",
    answer: (
      <>
        <p>Pour rester informé·e, ça se passe sur nos réseaux sociaux.</p>
        <div className="faq-item__actions">
          <StyledLink href={LINKEDIN_URL} bordered>
            LinkedIn
          </StyledLink>
          <StyledLink href={INSTAGRAM_URL} bordered>
            Instagram
          </StyledLink>
          <StyledLink href={YOUTUBE_URL} bordered>
            YouTube
          </StyledLink>
          <StyledLink href={TIKTOK_URL} bordered>
            TikTok
          </StyledLink>
          <StyledLink href={MEETUP_URL} bordered>
            Meetup
          </StyledLink>
        </div>
      </>
    ),
  },
];
