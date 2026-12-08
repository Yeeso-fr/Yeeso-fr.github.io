import { z } from "zod";
import { DirectorySlugSchema, PublicPathSchema } from "../shared/values";

import { type DirectoryRole, ORGANIZATION_ROLES, PERSON_ROLES } from "./roles";

export * from "./roles";

const RoleEntrySchema = z.object({
  role: z.enum([...PERSON_ROLES, ...ORGANIZATION_ROLES]),
  /** "Squad Animation", "Antenne Rennes", "Présidente"… */
  detail: z.string().optional(),
});

export type RoleEntry = z.infer<typeof RoleEntrySchema>;

const isPersonRole = (role: DirectoryRole) =>
  (PERSON_ROLES as readonly string[]).includes(role);

/** One profile of the directory: a person, or an organization. */
export const DirectoryEntrySchema = z
  .object({
    slug: DirectorySlugSchema,
    kind: z.enum(["personne", "entreprise"]),
    name: z.string().min(1),
    job: z.string().optional(),
    city: z.string().optional(),
    /** Squads the person belongs to (as a leader or a member). */
    squads: z.array(z.string()).optional(),
    /** Public path of the photo or logo. */
    photo: PublicPathSchema.optional(),
    /** Year the person or organization joined Yeeso. */
    since: z.number().int().min(2019).optional(),
    roles: z.array(RoleEntrySchema).min(1),
    /** Answer to "Pourquoi je soutiens Yeeso ?", when given. */
    why: z.string().min(1).optional(),
    linkedin: z.url().optional(),
  })
  .refine(
    (entry) =>
      entry.roles.every(
        ({ role }) => isPersonRole(role) === (entry.kind === "personne"),
      ),
    { message: "roles must match the kind (personne or entreprise)" },
  );

export type DirectoryEntry = z.infer<typeof DirectoryEntrySchema>;
export type DirectoryKind = DirectoryEntry["kind"];
