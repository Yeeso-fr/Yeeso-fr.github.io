import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { ProgramsPage } from "@/ui-kit/pages/Programs/ProgramsPage";

export const metadata: Metadata = buildPageMetadata({
  title: "Programmes",
  description:
    "Éducation, entreprise, réseau, conférences : découvrez les quatre programmes de Yeeso pour accélérer la mixité dans la tech, de la maternelle au comité de direction.",
  path: "/programmes",
  basePath,
});

export default function Page() {
  return <ProgramsPage />;
}
