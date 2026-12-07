import { DirectoryBrowser } from "@/ui-kit/components/templates/DirectoryBrowser/DirectoryBrowser";
import { DirectorySupporters } from "@/ui-kit/components/templates/DirectorySupporters/DirectorySupporters";
import { PageHeader } from "@/ui-kit/components/templates/PageHeader/PageHeader";
import type { DirectoryEntry } from "@/usecases/directory-filters";

export const DirectoryPage = ({ entries }: { entries: DirectoryEntry[] }) => (
  <>
    <PageHeader title="Annuaire" />
    <main id="maincontent" tabIndex={-1} className="main">
      <DirectorySupporters />
      <DirectoryBrowser entries={entries} />
    </main>
  </>
);
