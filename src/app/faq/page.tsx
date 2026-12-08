import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { FaqPage } from "@/ui-kit/pages/Faq/FaqPage";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ",
  description:
    "Adhésion, mentorat, écoles, conférences, partenariat, mécénat : nos réponses rapides aux questions fréquemment posées sur Yeeso.",
  path: "/faq",
  basePath,
});

export default function Page() {
  return <FaqPage />;
}
