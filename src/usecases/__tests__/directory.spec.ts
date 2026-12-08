import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  type DirectoryEntry,
  DirectoryEntrySchema,
} from "@/entities/directory/directory";
import {
  BUREAU_AND_LEADERS,
  filterDirectory,
  filterOptions,
  getDirectory,
  roleLabel,
  sortedRoles,
} from "@/usecases/directory";

function person(
  name: string,
  overrides: Partial<z.input<typeof DirectoryEntrySchema>> = {},
): DirectoryEntry {
  return DirectoryEntrySchema.parse({
    slug: name.toLowerCase(),
    kind: "personne",
    name,
    since: 2024,
    roles: [{ role: "membre" }],
    why: "Parce que.",
    ...overrides,
  });
}

const BUREAU = person("Sandrine", {
  roles: [{ role: "membre" }, { role: "bureau", detail: "Présidente" }],
});
const LEADER = person("Manon", {
  city: "Rennes",
  roles: [{ role: "leader", detail: "Antenne Rennes" }, { role: "membre" }],
});
const MEMBER = person("Camille", {
  city: "Nantes",
  job: "Développeuse",
  squads: ["Animation"],
});
const COMPANY = DirectoryEntrySchema.parse({
  slug: "entreprise",
  kind: "entreprise",
  name: "Entreprise",
  since: 2025,
  roles: [{ role: "hote" }, { role: "mecene" }],
  why: "Parce que.",
});
const ALL = [MEMBER, LEADER, BUREAU, COMPANY];

const names = (entries: DirectoryEntry[]) => entries.map((e) => e.name);

describe("sortedRoles", () => {
  it("puts the highest role of the pyramid first", () => {
    expect(sortedRoles(BUREAU)[0].role).toBe("bureau");
  });

  it("orders organization roles too", () => {
    expect(sortedRoles(COMPANY)[0].role).toBe("mecene");
  });
});

describe("roleLabel", () => {
  it("joins the role and its detail with a middle dot", () => {
    expect(roleLabel({ role: "leader", detail: "Squad Animation" })).toBe(
      "Yeeso leader · Squad Animation",
    );
  });

  it("shows the role alone without detail", () => {
    expect(roleLabel({ role: "membre" })).toBe("Membre");
  });
});

describe("filterDirectory", () => {
  it("keeps one kind, highest role first", () => {
    expect(names(filterDirectory(ALL, { kind: "personne" }))).toEqual([
      "Sandrine",
      "Manon",
      "Camille",
    ]);
  });

  it("shows Bureau and leaders for the default people view", () => {
    expect(
      names(
        filterDirectory(ALL, { kind: "personne", role: BUREAU_AND_LEADERS }),
      ),
    ).toEqual(["Sandrine", "Manon"]);
  });

  it("filters by any role held, not only the highest", () => {
    expect(
      names(filterDirectory(ALL, { kind: "personne", role: "membre" })),
    ).toEqual(["Sandrine", "Manon", "Camille"]);
  });

  it("filters by city", () => {
    expect(
      names(filterDirectory(ALL, { kind: "personne", city: "Rennes" })),
    ).toEqual(["Manon"]);
  });

  it("filters by squad", () => {
    expect(
      names(filterDirectory(ALL, { kind: "personne", squad: "Animation" })),
    ).toEqual(["Camille"]);
  });

  it("searches names, jobs and role details, ignoring accents and case", () => {
    expect(
      names(filterDirectory(ALL, { kind: "personne", query: "DEVELOPPEUSE" })),
    ).toEqual(["Camille"]);
  });

  it("finds a leader by her antenna", () => {
    expect(
      names(filterDirectory(ALL, { kind: "personne", query: "antenne" })),
    ).toEqual(["Manon"]);
  });
});

describe("filterOptions", () => {
  it("lists the cities of one kind, sorted", () => {
    expect(filterOptions(ALL, "personne").cities).toEqual(["Nantes", "Rennes"]);
  });

  it("lists the squads", () => {
    expect(filterOptions(ALL, "personne").squads).toEqual(["Animation"]);
  });
});

describe("DirectoryEntrySchema", () => {
  it("rejects a person with an organization role", () => {
    expect(
      DirectoryEntrySchema.safeParse({
        slug: "x",
        kind: "personne",
        name: "X",
        roles: [{ role: "mecene" }],
      }).success,
    ).toBe(false);
  });

  it("accepts every sample profile", async () => {
    expect(await getDirectory()).toHaveLength(13);
  });
});
