import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { YOUTUBE_PITCH_MON_JOB_PLAYLIST_ID } from "@/config/social-links";
import { EducationPage } from "@/ui-kit/pages/Education/EducationPage";
import { getPlaylistVideos } from "@/usecases/events";

export const metadata: Metadata = buildPageMetadata({
  title: "Éducation",
  description:
    "Yeeso sensibilise et accompagne dès le plus jeune âge pour déconstruire les stéréotypes de genre et faire découvrir les métiers du numérique.",
  path: "/education",
  basePath,
});

export default async function Page() {
  const pitchVideos = await getPlaylistVideos(
    YOUTUBE_PITCH_MON_JOB_PLAYLIST_ID,
    6,
  );
  return <EducationPage pitchVideos={pitchVideos} />;
}
