// The contact form validates in the browser: zod/mini keeps Zod's
// validation for a fraction of its weight in the client bundle.
import * as z from "zod/mini";

export const CONTACT_SUBJECTS = [
  "Rejoindre l'association",
  "Devenir partenaire",
  "Presse",
  "Autre",
] as const;

const required = (message: string) =>
  z.string().check(z.trim(), z.minLength(1, message));

/** A message sent from the contact form; each rule carries its own error. */
export const ContactMessageSchema = z.object({
  lastName: required("Indiquez votre nom."),
  firstName: required("Indiquez votre prénom."),
  email: required("Indiquez votre adresse e-mail.").check(
    z.regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "Ajoutez un « @ » et un domaine, par exemple vous@exemple.fr.",
    ),
  ),
  subject: z.enum(CONTACT_SUBJECTS),
  message: required("Décrivez votre demande avant d'envoyer le message."),
});

export type ContactMessage = z.infer<typeof ContactMessageSchema>;
export type ContactDraft = z.input<typeof ContactMessageSchema>;
export type ContactField = Exclude<keyof ContactMessage, "subject">;
export type ContactErrors = Partial<Record<ContactField, string>>;

/** The first error of each invalid field, or undefined when all are valid. */
export function validateContactMessage(
  draft: ContactDraft,
): { message: ContactMessage } | { errors: ContactErrors } {
  const result = ContactMessageSchema.safeParse(draft);
  if (result.success) return { message: result.data };
  const { fieldErrors } = z.flattenError(result.error);
  return {
    errors: Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [
        field,
        messages?.[0],
      ]),
    ),
  };
}
