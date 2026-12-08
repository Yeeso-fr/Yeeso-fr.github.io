import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import {
  type DirectoryEntry,
  DirectoryEntrySchema,
  type DirectoryKind,
} from "@/entities/directory/directory";
import { SAMPLE_DIRECTORY } from "./sample-directory";

/**
 * Checkout of the directory repository (one YAML file per profile, checked
 * in CI there). CI checks it out into the site's folder; locally, clone it
 * there too. Absent: sample profiles in development, none in production
 * (sample texts must never be published).
 */
const DIRECTORY_DIR = join(process.cwd(), "annuaire");

const FOLDERS: Record<DirectoryKind, string> = {
  personne: "personnes",
  entreprise: "entreprises",
};

/** Photos are copied here, served at /generated/annuaire/… (git-ignored). */
const PUBLIC_DIR = join(process.cwd(), "public", "generated", "annuaire");

/** A profile file, as written in the directory repository (in French). */
const ProfileFileSchema = z.object({
  nom: z.string(),
  metier: z.string().optional(),
  ville: z.string().optional(),
  squads: z.array(z.string()).optional(),
  photo: z.string().optional(),
  depuis: z.number().optional(),
  roles: z.array(z.object({ role: z.string(), detail: z.string().optional() })),
  pourquoi: z.string().optional(),
  linkedin: z.string().optional(),
  /** Date of the person's written consent: no consent, no publication. */
  consentement: z.union([z.string(), z.date()]),
});

async function storePhoto(
  dir: string,
  folder: string,
  fileName: string,
): Promise<string | undefined> {
  const source = join(dir, folder, fileName);
  if (!existsSync(source)) {
    console.warn(`[directory] missing photo ${folder}/${fileName}`);
    return undefined;
  }
  await mkdir(join(PUBLIC_DIR, folder), { recursive: true });
  await copyFile(source, join(PUBLIC_DIR, folder, fileName));
  return `/generated/annuaire/${folder}/${fileName}`;
}

async function readProfile(
  dir: string,
  kind: DirectoryKind,
  fileName: string,
): Promise<DirectoryEntry | undefined> {
  const folder = FOLDERS[kind];
  const label = `${folder}/${fileName}`;
  try {
    const file = ProfileFileSchema.safeParse(
      parse(await readFile(join(dir, folder, fileName), "utf8")),
    );
    const entry = file.success
      ? DirectoryEntrySchema.safeParse(
          await toEntry(file.data, kind, fileName, dir),
        )
      : file;
    if (entry.success) return entry.data;
    console.warn(`[directory] ${label} ignored`, entry.error.issues);
  } catch (error) {
    console.warn(`[directory] could not read ${label}`, error);
  }
  return undefined;
}

/** The French fields of a profile file, as a directory entry to check. */
async function toEntry(
  data: z.infer<typeof ProfileFileSchema>,
  kind: DirectoryKind,
  fileName: string,
  dir: string,
) {
  return {
    slug: basename(fileName, extname(fileName)),
    kind,
    name: data.nom,
    job: data.metier,
    city: data.ville,
    squads: data.squads,
    photo: data.photo
      ? await storePhoto(dir, FOLDERS[kind], data.photo)
      : undefined,
    since: data.depuis,
    roles: data.roles,
    why: data.pourquoi?.trim(),
    linkedin: data.linkedin,
  };
}

async function readFolder(
  dir: string,
  kind: DirectoryKind,
): Promise<DirectoryEntry[]> {
  const folder = join(dir, FOLDERS[kind]);
  if (!existsSync(folder)) return [];
  const files = (await readdir(folder)).filter((name) => /\.ya?ml$/.test(name));
  const entries = await Promise.all(
    files.map((name) => readProfile(dir, kind, name)),
  );
  return entries.filter((entry): entry is DirectoryEntry => Boolean(entry));
}

/** Sample profiles in development; none in production, where sample texts
 *  must never be published. */
function withoutRepository(dir: string): DirectoryEntry[] {
  if (process.env.NODE_ENV === "production") {
    console.warn(`[directory] ${dir} not found: no profiles`);
    return [];
  }
  console.warn(`[directory] ${dir} not found: showing sample profiles`);
  return readSample();
}

function readSample(): DirectoryEntry[] {
  return SAMPLE_DIRECTORY.flatMap((raw) => {
    const parsed = DirectoryEntrySchema.safeParse(raw);
    if (parsed.success) return [parsed.data];
    console.warn("[directory] invalid sample profile", parsed.error.issues);
    return [];
  });
}

/** Valid, consented profiles only: an invalid file is reported and left
 *  out, it never breaks the build. */
export async function readDirectoryEntries(
  dir = DIRECTORY_DIR,
): Promise<DirectoryEntry[]> {
  if (!existsSync(dir)) return withoutRepository(dir);
  const [people, organizations] = await Promise.all([
    readFolder(dir, "personne"),
    readFolder(dir, "entreprise"),
  ]);
  return [...people, ...organizations];
}
