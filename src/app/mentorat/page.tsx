import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { MentoratPage } from "@/ui-kit/pages/Mentorat/MentoratPage";

export const metadata: Metadata = buildPageMetadata({
  title: "Mentorat",
  description:
    "Prenez rendez-vous avec un mentor ou une marraine de l'IT Women Network pour un échange de mentorat.",
  path: "/mentorat",
  basePath,
});

export default function Page() {
  return <MentoratPage />;
}
