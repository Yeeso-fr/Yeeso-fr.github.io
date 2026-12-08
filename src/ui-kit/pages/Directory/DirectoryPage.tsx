import { DirectoryBrowser } from "@/ui-kit/components/templates/DirectoryBrowser/DirectoryBrowser";
import { DirectorySupporters } from "@/ui-kit/components/templates/DirectorySupporters/DirectorySupporters";
import { PageHeader } from "@/ui-kit/components/templates/PageHeader/PageHeader";
import type { DirectoryEntry } from "@/usecases/directory-filters";
import "./DirectoryPage.css";

export const DirectoryPage = ({ entries }: { entries: DirectoryEntry[] }) => (
  <>
    <PageHeader title="Annuaire" />
    <main id="maincontent" tabIndex={-1} className="main">
      <section className="directory-page__intro">
        <div className="container">
          <p className="directory-page__lead">
            Les bénévoles de Yeeso, leurs rôles et leurs villes, et les
            entreprises qui nous soutiennent. Filtrez par antenne ou par squad
            pour trouver la bonne personne.
          </p>
        </div>
      </section>
      <DirectorySupporters />
      <DirectoryBrowser entries={entries} />
    </main>
  </>
);
