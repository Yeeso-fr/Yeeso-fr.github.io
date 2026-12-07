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
    if (!file.success) {
      console.warn(`[directory] ${label} ignored`, file.error.issues);
      return undefined;
    }
    const data = file.data;
    const entry = DirectoryEntrySchema.safeParse({
      slug: basename(fileName, extname(fileName)),
      kind,
      name: data.nom,
      job: data.metier,
      city: data.ville,
      squads: data.squads,
      photo: data.photo ? await storePhoto(dir, folder, data.photo) : undefined,
      since: data.depuis,
      roles: data.roles,
      why: data.pourquoi?.trim(),
      linkedin: data.linkedin,
    });
    if (!entry.success) {
      console.warn(`[directory] ${label} ignored`, entry.error.issues);
      return undefined;
    }
    return entry.data;
  } catch (error) {
    console.warn(`[directory] could not read ${label}`, error);
    return undefined;
  }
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
  if (!existsSync(dir)) {
    const useSample = process.env.NODE_ENV !== "production";
    console.warn(
      `[directory] ${dir} not found: ${useSample ? "showing sample profiles" : "no profiles"}`,
    );
    return useSample ? readSample() : [];
  }
  const [people, organizations] = await Promise.all([
    readFolder(dir, "personne"),
    readFolder(dir, "entreprise"),
  ]);
  return [...people, ...organizations];
}
