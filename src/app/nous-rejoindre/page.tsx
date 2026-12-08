import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { NousRejoindrePage } from "@/ui-kit/pages/NousRejoindre/NousRejoindrePage";

export const metadata: Metadata = buildPageMetadata({
  title: "Adhésion & Don",
  description:
    "Adhérez à Yeeso ou soutenez notre mission par un don : développez votre réseau, votre expertise et votre engagement pour la mixité dans la Tech.",
  path: "/nous-rejoindre",
  basePath,
});

export default function Page() {
  return <NousRejoindrePage />;
}
