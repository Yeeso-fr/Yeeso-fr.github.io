import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { DirectoryEntry } from "@/entities/directory/directory";
import { readDirectoryEntries } from "@/infrastructure/directory/directory.repository";
import { SAMPLE_DIRECTORY } from "@/infrastructure/directory/sample-directory";

const PROFILES: Record<string, string> = {
  "personnes/manon.yml": `
nom: Manon
ville: Rennes
squads: [Support IT]
depuis: 2024
roles:
  - role: leader
    detail: Antenne Rennes
  - role: membre
pourquoi: Parce que.
consentement: 2026-12-08
`,
  "personnes/sans-consentement.yml": `
nom: Sans Consentement
roles:
  - role: membre
`,
  "personnes/mauvais-role.yml": `
nom: Mauvais Rôle
roles:
  - role: mecene
consentement: 2026-12-08
`,
  "personnes/casse.yml": "nom: [pas fermé",
  "entreprises/entreprise-a.yml": `
nom: Entreprise A
roles:
  - role: hote
consentement: 2026-12-08
`,
};

let dir: string;
let entries: DirectoryEntry[];
const bySlug = (slug: string) => entries.find((e) => e.slug === slug);

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), "annuaire-"));
  await mkdir(join(dir, "personnes"));
  await mkdir(join(dir, "entreprises"));
  for (const [path, content] of Object.entries(PROFILES)) {
    await writeFile(join(dir, path), content);
  }
  vi.spyOn(console, "warn").mockImplementation(() => {});
  entries = await readDirectoryEntries(dir);
});

afterAll(async () => {
  vi.restoreAllMocks();
  await rm(dir, { recursive: true, force: true });
});

describe("readDirectoryEntries from YAML files", () => {
  it("keeps only valid, consented profiles", () => {
    expect(entries.map((e) => e.slug).sort()).toEqual([
      "entreprise-a",
      "manon",
    ]);
  });

  it("maps the French fields to the profile", () => {
    expect(bySlug("manon")).toMatchObject({
      kind: "personne",
      name: "Manon",
      city: "Rennes",
      squads: ["Support IT"],
      since: 2024,
      why: "Parce que.",
    });
  });

  it("reads the roles with their detail", () => {
    expect(bySlug("manon")?.roles[0]).toEqual({
      role: "leader",
      detail: "Antenne Rennes",
    });
  });

  it("takes the kind from the folder", () => {
    expect(bySlug("entreprise-a")?.kind).toBe("entreprise");
  });
});

describe("readDirectoryEntries without the directory repository", () => {
  const missing = join(tmpdir(), "annuaire-absent");

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("never shows the sample profiles in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(await readDirectoryEntries(missing)).toEqual([]);
  });

  it("shows valid sample profiles in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(await readDirectoryEntries(missing)).toHaveLength(
      SAMPLE_DIRECTORY.length,
    );
  });
});
