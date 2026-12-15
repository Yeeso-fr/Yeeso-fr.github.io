import {
  CONTACT_EMAIL,
  YOUTUBE_PITCH_MON_JOB_PLAYLIST_ID,
} from "@/config/social-links";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import { EducationSection } from "@/ui-kit/components/templates/EducationSection/EducationSection";
import { EducationToolsSection } from "@/ui-kit/components/templates/EducationToolsSection/EducationToolsSection";
import { PageHeader } from "@/ui-kit/components/templates/PageHeader/PageHeader";
import { VideoPlaylistSection } from "@/ui-kit/components/templates/VideoPlaylistSection/VideoPlaylistSection";
import type { VideoWithThumbnail } from "@/usecases/events";
import "./EducationPage.css";

type EducationPageProps = {
  /** Latest videos of the "Pitch mon job" playlist. */
  pitchVideos?: VideoWithThumbnail[];
};

export const EducationPage = ({ pitchVideos = [] }: EducationPageProps) => {
  return (
    <>
      <PageHeader title="Éducation" />
      <main id="maincontent" tabIndex={-1} className="main">
        <section className="education-page__intro">
          <div className="container">
            <p className="education-page__lead">
              Yeeso sensibilise et accompagne dès le plus jeune âge pour
              déconstruire les stéréotypes de genre et faire découvrir les
              métiers du numérique. Une question, un projet ? Écrivez-nous à{" "}
              <StyledLink href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </StyledLink>
              .
            </p>
          </div>
        </section>

        <EducationSection />
        <EducationToolsSection />
        <VideoPlaylistSection
          id="pitch-mon-job"
          eyebrow="Pitch mon job"
          title="Les métiers du numérique en vidéo"
          lead="Des femmes de la tech présentent leur métier en quelques minutes : de quoi découvrir des parcours variés et s'y projeter."
          playlistId={YOUTUBE_PITCH_MON_JOB_PLAYLIST_ID}
          videos={pitchVideos}
          othersTitle="Autres métiers"
          linkLabel="Voir toutes les vidéos Pitch mon job"
        />
      </main>
    </>
  );
};
