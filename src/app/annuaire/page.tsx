import type { Metadata } from "next";
import { buildPageMetadata } from "@/config/seo";
import { DirectoryPage } from "@/ui-kit/pages/Directory/DirectoryPage";
import { getDirectory } from "@/usecases/directory";

const basePath = process.env.PAGES_BASE_PATH ?? "";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Annuaire",
    description:
      "L'annuaire de Yeeso : les bénévoles qui font vivre l'association, leurs rôles, et les entreprises qui nous soutiennent.",
    path: "/annuaire",
    basePath,
  }),
  // TODO: remove (and add the page to the menu and sitemaps) once the
  // directory has real data. Sample data until then.
  robots: { index: false, follow: false },
};

export default async function Page() {
  return <DirectoryPage entries={await getDirectory()} />;
}
