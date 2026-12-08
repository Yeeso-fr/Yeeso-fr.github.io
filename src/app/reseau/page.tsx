import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { NetworkPage } from "@/ui-kit/pages/Network/NetworkPage";

export const metadata: Metadata = buildPageMetadata({
  title: "Réseau",
  description:
    "IT Women Network : mentorat, coding dojos, groupes de parole et conférences. Rejoignez le réseau d'entraide de Yeeso pour progresser ensemble dans l'IT.",
  path: "/reseau",
  basePath,
});

export default function Page() {
  return <NetworkPage />;
}
