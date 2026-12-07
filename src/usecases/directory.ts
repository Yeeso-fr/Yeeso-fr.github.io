import {
  type DirectoryEntry,
  type DirectoryKind,
  type DirectoryRole,
  ORGANIZATION_ROLES,
  PERSON_ROLES,
  ROLE_LABELS,
  type RoleEntry,
} from "@/entities/directory/directory";
import { readDirectoryEntries } from "@/infrastructure/directory/directory.repository";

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
  const order = rolesOf(filters.kind);
  const rank = (entry: DirectoryEntry) =>
    order.indexOf(sortedRoles(entry)[0].role);
  return entries
    .filter(
      (entry) =>
        entry.kind === filters.kind &&
        (!filters.city || entry.city === filters.city) &&
        (!filters.squad || entry.squads?.includes(filters.squad)) &&
        matchesRole(entry, filters.role) &&
        normalize(
          [
            entry.name,
            entry.job,
            entry.city,
            ...entry.roles.map((r) => r.detail),
          ].join(" "),
        ).includes(query),
    )
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "fr"));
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

export function getDirectory(): DirectoryEntry[] {
  return readDirectoryEntries();
}
