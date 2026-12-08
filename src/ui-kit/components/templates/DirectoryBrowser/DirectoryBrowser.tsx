"use client";

import { useRef, useState } from "react";
import { ROLE_LABELS } from "@/entities/directory/directory";
import {
  BUREAU_AND_LEADERS,
  type DirectoryEntry,
  type DirectoryKind,
  filterDirectory,
  filterOptions,
  roleLabel,
  rolesOf,
  sortedRoles,
} from "@/usecases/directory-filters";
import { DirectoryAvatar } from "./DirectoryAvatar";
import { DirectoryProfile } from "./DirectoryProfile";
import "./DirectoryBrowser.css";

const KINDS: { kind: DirectoryKind; label: string }[] = [
  { kind: "personne", label: "Personnes" },
  { kind: "entreprise", label: "Entreprises" },
];

/** Default view, decided on 2 November 2026: leaders for people, patrons
 *  (mécènes) for organizations. */
const defaultRole = (kind: DirectoryKind) =>
  kind === "personne" ? BUREAU_AND_LEADERS : "mecene";

const RoleOptions = ({ kind }: { kind: DirectoryKind }) => (
  <>
    <option value="">Tous les rôles</option>
    {kind === "personne" && (
      <option value={BUREAU_AND_LEADERS}>Bureau et Yeeso leaders</option>
    )}
    {rolesOf(kind).map((id) => (
      <option key={id} value={id}>
        {ROLE_LABELS[id]}
      </option>
    ))}
  </>
);

const SquadFilter = ({
  squads,
  value,
  onChange,
}: {
  squads: string[];
  value: string;
  onChange: (squad: string) => void;
}) => (
  <div className="directory-browser__field">
    <label htmlFor="directory-squad">Squad</label>
    <select
      id="directory-squad"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">Toutes les squads</option>
      {squads.map((name) => (
        <option key={name}>{name}</option>
      ))}
    </select>
  </div>
);

const ResultCount = ({ count }: { count: number }) => (
  <>
    <p className="directory-browser__count" aria-live="polite">
      <strong>{count}</strong> {count > 1 ? "profils" : "profil"}
    </p>
    {count === 0 && (
      <p className="directory-browser__empty">
        Aucun profil ne correspond à cette recherche.
      </p>
    )}
  </>
);

export const DirectoryBrowser = ({
  entries,
}: {
  entries: DirectoryEntry[];
}) => {
  const [kind, setKind] = useState<DirectoryKind>("personne");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [role, setRole] = useState(defaultRole("personne"));
  const [squad, setSquad] = useState("");
  const [opened, setOpened] = useState<DirectoryEntry>();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const { cities, squads } = filterOptions(entries, kind);
  const results = filterDirectory(entries, { kind, query, city, role, squad });

  const switchKind = (next: DirectoryKind) => {
    setKind(next);
    setCity("");
    setSquad("");
    setRole(defaultRole(next));
  };

  const open = (entry: DirectoryEntry) => {
    setOpened(entry);
    dialogRef.current?.showModal();
  };

  return (
    <section className="directory-browser">
      <div className="container">
        <fieldset className="directory-browser__kind">
          <legend className="sr-only">Afficher</legend>
          {KINDS.map((option) => (
            <button
              key={option.kind}
              type="button"
              className="directory-browser__kind-button"
              aria-pressed={kind === option.kind}
              onClick={() => switchKind(option.kind)}
            >
              {option.label}
            </button>
          ))}
        </fieldset>

        <div className="directory-browser__filters">
          <div className="directory-browser__field">
            <label htmlFor="directory-search">Rechercher</label>
            <input
              id="directory-search"
              type="search"
              value={query}
              placeholder="Nom, métier, squad…"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="directory-browser__field">
            <label htmlFor="directory-city">Ville</label>
            <select
              id="directory-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            >
              <option value="">Toutes les villes</option>
              {cities.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
          <div className="directory-browser__field">
            <label htmlFor="directory-role">Rôle</label>
            <select
              id="directory-role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              <RoleOptions kind={kind} />
            </select>
          </div>
          {kind === "personne" && (
            <SquadFilter squads={squads} value={squad} onChange={setSquad} />
          )}
        </div>

        <ResultCount count={results.length} />

        <ul className="directory-browser__grid">
          {results.map((entry) => (
            <li key={entry.slug}>
              <button
                type="button"
                className="directory-card"
                aria-haspopup="dialog"
                onClick={() => open(entry)}
              >
                <DirectoryAvatar entry={entry} size="sm" />
                <span className="directory-card__body">
                  <span className="directory-card__name">{entry.name}</span>
                  {(entry.job || entry.city) && (
                    <span className="directory-card__meta">
                      {[entry.job, entry.city].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </span>
                <span className="directory-card__badge">
                  {roleLabel(sortedRoles(entry)[0])}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <DirectoryProfile
        ref={dialogRef}
        entry={opened}
        onClose={() => setOpened(undefined)}
      />
    </section>
  );
};
