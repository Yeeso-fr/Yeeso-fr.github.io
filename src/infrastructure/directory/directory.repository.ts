import {
  type DirectoryEntry,
  DirectoryEntrySchema,
} from "@/entities/directory/directory";

// TODO: read the profiles from the directory repository (one YAML file per
// person, checked in CI there) once it exists. Until then, sample data:
// the people are real (Bureau and leaders already shown on the site), but
// the "why" texts, years and the "Exemple" / "Entreprise" profiles are not.
const WHY =
  "Texte d'exemple : ici, la réponse de la personne à « Pourquoi je soutiens Yeeso ? », en quelques phrases.";
const WHY_ORG =
  "Texte d'exemple : ici, la réponse de l'entreprise à « Pourquoi nous soutenons Yeeso ? ».";

const SAMPLE: unknown[] = [
  {
    slug: "houleymatou-balde",
    kind: "personne",
    name: "Houleymatou Baldé",
    job: "Ingénieure études et développement logiciel",
    city: "Lyon",
    photo: "/img/photos/team/houleymatou-hero.webp",
    since: 2021,
    roles: [{ role: "leader", detail: "Direction" }, { role: "membre" }],
    why: WHY,
    linkedin: "https://www.linkedin.com/",
  },
  {
    slug: "sandrine-waleckx",
    kind: "personne",
    name: "Sandrine Waleckx",
    job: "Soignante",
    since: 2022,
    roles: [{ role: "bureau", detail: "Présidente" }, { role: "membre" }],
    why: WHY,
    linkedin: "https://www.linkedin.com/in/sandrine-waleckx-a1a631215/",
  },
  {
    slug: "pauline-bicheler-diallo",
    kind: "personne",
    name: "Pauline Bicheler Diallo",
    job: "Responsable Diversité et Inclusion",
    squads: ["Partenariats"],
    since: 2023,
    roles: [
      { role: "bureau", detail: "Secrétaire générale" },
      { role: "leader", detail: "Squad Partenariats" },
      { role: "membre" },
    ],
    why: WHY,
    linkedin: "https://www.linkedin.com/in/paulinebicheler/",
  },
  {
    slug: "angelique",
    kind: "personne",
    name: "Angélique",
    photo: "/img/photos/team/angelique.webp",
    squads: ["Support IT"],
    since: 2024,
    roles: [{ role: "leader", detail: "Squad Support IT" }, { role: "membre" }],
    why: WHY,
    linkedin: "https://www.linkedin.com/in/angelique-henry/",
  },
  {
    slug: "floriane",
    kind: "personne",
    name: "Floriane",
    photo: "/img/photos/team/floriane.webp",
    squads: ["Animation"],
    since: 2024,
    roles: [{ role: "leader", detail: "Squad Animation" }, { role: "membre" }],
    why: WHY,
    linkedin: "https://www.linkedin.com/in/floriane-poupeney-69800696/",
  },
  {
    slug: "albane",
    kind: "personne",
    name: "Albane",
    city: "Lyon",
    photo: "/img/photos/team/albane.webp",
    since: 2023,
    roles: [{ role: "leader", detail: "Antenne Lyon" }, { role: "membre" }],
    why: WHY,
  },
  {
    slug: "manon",
    kind: "personne",
    name: "Manon",
    city: "Rennes",
    photo: "/img/photos/team/manon.webp",
    since: 2024,
    roles: [{ role: "leader", detail: "Antenne Rennes" }, { role: "membre" }],
    why: WHY,
  },
  {
    slug: "camille-exemple",
    kind: "personne",
    name: "Camille Exemple",
    job: "Développeuse",
    city: "Nantes",
    squads: ["Animation"],
    since: 2025,
    roles: [{ role: "membre" }],
    why: WHY,
  },
  {
    slug: "alex-exemple",
    kind: "personne",
    name: "Alex Exemple",
    job: "Directeur technique",
    city: "Paris",
    since: 2026,
    roles: [{ role: "soutien" }],
    why: WHY,
  },
  {
    slug: "entreprise-a",
    kind: "entreprise",
    name: "Entreprise A",
    city: "Paris",
    since: 2024,
    roles: [{ role: "mecene" }, { role: "hote" }],
    why: WHY_ORG,
  },
  {
    slug: "entreprise-b",
    kind: "entreprise",
    name: "Entreprise B",
    city: "Lyon",
    since: 2025,
    roles: [
      { role: "mecene-competences" },
      { role: "sponsor", detail: "Livre Yeeso" },
    ],
    why: WHY_ORG,
  },
  {
    slug: "entreprise-c",
    kind: "entreprise",
    name: "Entreprise C",
    city: "Nantes",
    since: 2025,
    roles: [{ role: "partenaire", detail: "Ateliers en entreprise" }],
    why: WHY_ORG,
  },
  {
    slug: "entreprise-d",
    kind: "entreprise",
    name: "Entreprise D",
    city: "Rennes",
    since: 2026,
    roles: [{ role: "hote", detail: "IT Women Talks Rennes" }],
    why: WHY_ORG,
  },
];

/** Valid profiles only: an invalid one is reported and left out. */
export function readDirectoryEntries(): DirectoryEntry[] {
  return SAMPLE.flatMap((raw) => {
    const parsed = DirectoryEntrySchema.safeParse(raw);
    if (parsed.success) return [parsed.data];
    console.warn("[directory] invalid profile", parsed.error.issues);
    return [];
  });
}
