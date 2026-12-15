import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { ContactPage } from "@/ui-kit/pages/Contact/ContactPage";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Écoles, entreprises, bénévoles, journalistes : contactez Yeeso pour toute question ou projet autour de la mixité et de l'inclusion dans la tech.",
  path: "/contact",
  basePath,
});

export default function Page() {
  return <ContactPage />;
}
