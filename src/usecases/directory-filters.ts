/**
 * Pure directory helpers (sorting, labels, filters). No file access: safe
 * to import from client components. Reading the profiles is in
 * `usecases/directory.ts`.
 */
import type {
  DirectoryEntry,
  DirectoryKind,
  RoleEntry,
} from "@/entities/directory/directory";
import {
  type DirectoryRole,
  ORGANIZATION_ROLES,
  PERSON_ROLES,
  ROLE_LABELS,
} from "@/entities/directory/roles";

export type { DirectoryEntry, DirectoryKind, DirectoryRole };

/** Roles of a kind of profile, highest first. */
export const rolesOf = (kind: DirectoryKind): readonly DirectoryRole[] =>
  kind === "personne" ? PERSON_ROLES : ORGANIZATION_ROLES;

/** The entry's roles, highest first. */
export function sortedRoles(entry: DirectoryEntry): RoleEntry[] {
  const order = rolesOf(entry.kind);
  return [...entry.roles].sort(
    (a, b) => order.indexOf(a.role) - order.indexOf(b.role),
  );
}

/** "Yeeso leader · Antenne Rennes", "Membre", "Mécène"… */
export const roleLabel = ({ role, detail }: RoleEntry) =>
  detail ? `${ROLE_LABELS[role]} · ${detail}` : ROLE_LABELS[role];

/** Role filter value for the default people view. */
export const BUREAU_AND_LEADERS = "bureau+leader";

export type DirectoryFilters = {
  kind: DirectoryKind;
  query?: string;
  city?: string;
  /** A role id, BUREAU_AND_LEADERS, or empty for every role. */
  role?: string;
  squad?: string;
};

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Kind, city and squad filters; an empty filter matches everyone. */
const matchesPlace = (entry: DirectoryEntry, filters: DirectoryFilters) =>
  entry.kind === filters.kind &&
  isAnyOr(filters.city, [entry.city]) &&
  isAnyOr(filters.squad, entry.squads);

/** An empty filter matches everything; otherwise one of `values` must equal it. */
const isAnyOr = (filter: string | undefined, values: unknown[] = []) =>
  !filter || values.includes(filter);

/** What the search box looks in, without accents or capitals. */
const searchableText = (entry: DirectoryEntry) =>
  normalize(
    [
      entry.name,
      entry.job,
      entry.city,
      ...entry.roles.map((r) => r.detail),
    ].join(" "),
  );

const byRoleThenName = (kind: DirectoryKind) => {
  const order = rolesOf(kind);
  const rank = (entry: DirectoryEntry) =>
    order.indexOf(sortedRoles(entry)[0].role);
  return (a: DirectoryEntry, b: DirectoryEntry) =>
    rank(a) - rank(b) || a.name.localeCompare(b.name, "fr");
};

const matchesRole = (entry: DirectoryEntry, role?: string) => {
  if (!role) return true;
  const wanted = role === BUREAU_AND_LEADERS ? ["bureau", "leader"] : [role];
  return entry.roles.some((r) => wanted.includes(r.role));
};

/** Profiles matching the filters, highest role first, then by name. */
export function filterDirectory(
  entries: DirectoryEntry[],
  filters: DirectoryFilters,
): DirectoryEntry[] {
  const query = normalize(filters.query?.trim() ?? "");
  return entries
    .filter(
      (entry) =>
        matchesPlace(entry, filters) &&
        matchesRole(entry, filters.role) &&
        searchableText(entry).includes(query),
    )
    .sort(byRoleThenName(filters.kind));
}

/** Distinct, sorted values for the city and squad filters. */
export function filterOptions(entries: DirectoryEntry[], kind: DirectoryKind) {
  const ofKind = entries.filter((entry) => entry.kind === kind);
  const distinct = (values: (string | undefined)[]) =>
    [...new Set(values.filter((v): v is string => Boolean(v)))].sort((a, b) =>
      a.localeCompare(b, "fr"),
    );
  return {
    cities: distinct(ofKind.map((entry) => entry.city)),
    squads: distinct(ofKind.flatMap((entry) => entry.squads ?? [])),
  };
}
