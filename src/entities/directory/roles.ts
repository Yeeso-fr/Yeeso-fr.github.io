/**
 * Directory roles and their labels: plain constants, without Zod, so the
 * directory browser can use them in the browser (see AGENTS.md).
 */
export const PERSON_ROLES = ["bureau", "leader", "membre", "soutien"] as const;
export const ORGANIZATION_ROLES = [
  "mecene",
  "mecene-competences",
  "partenaire",
  "sponsor",
  "donateur",
  "hote",
] as const;

export type PersonRole = (typeof PERSON_ROLES)[number];
export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];
export type DirectoryRole = PersonRole | OrganizationRole;

/**
 * Display labels, in pyramid order (highest first), as decided at the
 * 2 November 2026 meeting. The card shows the highest role only.
 */
export const ROLE_LABELS: Record<DirectoryRole, string> = {
  bureau: "Membre du Bureau",
  leader: "Yeeso leader",
  membre: "Membre",
  soutien: "Soutien",
  mecene: "Mécène",
  "mecene-competences": "Mécène de compétences",
  // TODO: name to be decided (companies buying Yeeso's services).
  partenaire: "Partenaire",
  sponsor: "Sponsor",
  donateur: "Donateur",
  hote: "Hôte de meetup",
};
