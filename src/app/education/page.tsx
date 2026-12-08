import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { EducationPage } from "@/ui-kit/pages/Education/EducationPage";

export const metadata: Metadata = buildPageMetadata({
  title: "Éducation",
  description:
    "Yeeso sensibilise et accompagne dès le plus jeune âge pour déconstruire les stéréotypes de genre et faire découvrir les métiers du numérique.",
  path: "/education",
  basePath,
});

export default function Page() {
  return <EducationPage />;
}
