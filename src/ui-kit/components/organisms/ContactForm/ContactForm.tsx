"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL } from "@/config/social-links";
import {
  CONTACT_SUBJECTS,
  type ContactDraft,
  type ContactErrors,
  type ContactField as Field,
  validateContactMessage,
} from "@/entities/contact/contact";
import { ContactField } from "./ContactField";
import { sendContactMessage } from "./send-contact-message";
import "./ContactForm.css";

type SubmitStatus = "idle" | "submitting" | "success" | "error";

const EMPTY_DRAFT: ContactDraft = {
  lastName: "",
  firstName: "",
  email: "",
  subject: CONTACT_SUBJECTS[0],
  message: "",
};

/** In display order: the first invalid one gets the focus. */
const FIELD_IDS: Record<Field, string> = {
  lastName: "contact-last-name",
  firstName: "contact-first-name",
  email: "contact-email",
  message: "contact-message",
};

function focusFirstInvalid(errors: ContactErrors): void {
  const first = (Object.keys(FIELD_IDS) as Field[]).find(
    (field) => errors[field],
  );
  if (first) document.getElementById(FIELD_IDS[first])?.focus();
}

const statusAfterSending = (sent: boolean): SubmitStatus =>
  sent ? "success" : "error";

const SuccessMessage = () => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus(), []);
  return (
    <div className="contact-form framed-four-corners" role="status">
      <h2 className="contact-form__title" ref={titleRef} tabIndex={-1}>
        Message envoyé
      </h2>
      <p className="contact-form__status contact-form__status--success">
        Merci, votre message a bien été transmis à l'équipe Yeeso. Nous revenons
        vers vous rapidement.
      </p>
    </div>
  );
};

const FailureMessage = () => (
  <p className="contact-form__status contact-form__status--error" role="alert">
    L'envoi a échoué. Réessayez, ou écrivez-nous directement à{" "}
    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
  </p>
);

const SubmitButton = ({ submitting }: { submitting: boolean }) => (
  <button type="submit" className="contact-form__submit" disabled={submitting}>
    {submitting ? "Envoi en cours…" : "Envoyer le message"}
  </button>
);

export const ContactForm = () => {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});

  /** Updates a field and clears its error, which the visitor is fixing. */
  const update =
    (field: keyof ContactDraft) => (event: { target: { value: string } }) => {
      setDraft((previous) => ({ ...previous, [field]: event.target.value }));
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    };

  const showErrors = (invalid: ContactErrors) => {
    setErrors(invalid);
    focusFirstInvalid(invalid);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContactMessage(draft);
    if ("errors" in validation) return showErrors(validation.errors);
    setErrors({});
    setStatus("submitting");
    setStatus(statusAfterSending(await sendContactMessage(validation.message)));
  };

  if (status === "success") return <SuccessMessage />;

  return (
    <form
      className="contact-form framed-four-corners"
      onSubmit={handleSubmit}
      noValidate
    >
      <fieldset className="contact-form__fieldset">
        <legend>
          <h2 className="contact-form__title">Nous écrire</h2>
        </legend>

        <p className="contact-form__required-note">
          Les champs marqués d'un <span aria-hidden="true">*</span> sont
          obligatoires.
        </p>

        {status === "error" && <FailureMessage />}

        <ContactField
          id={FIELD_IDS.lastName}
          label="Nom"
          error={errors.lastName}
        >
          {(aria) => (
            <input
              {...aria}
              name="lastName"
              type="text"
              required
              autoComplete="family-name"
              value={draft.lastName}
              onChange={update("lastName")}
            />
          )}
        </ContactField>

        <ContactField
          id={FIELD_IDS.firstName}
          label="Prénom"
          error={errors.firstName}
        >
          {(aria) => (
            <input
              {...aria}
              name="firstName"
              type="text"
              required
              autoComplete="given-name"
              value={draft.firstName}
              onChange={update("firstName")}
            />
          )}
        </ContactField>

        <ContactField id={FIELD_IDS.email} label="E-mail" error={errors.email}>
          {(aria) => (
            <input
              {...aria}
              name="email"
              type="email"
              required
              autoComplete="email"
              value={draft.email}
              onChange={update("email")}
            />
          )}
        </ContactField>

        <div className="contact-form__field">
          <label htmlFor="contact-subject">Sujet</label>
          <select
            id="contact-subject"
            name="subject"
            value={draft.subject}
            onChange={update("subject")}
          >
            {CONTACT_SUBJECTS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <ContactField
          id={FIELD_IDS.message}
          label="Message"
          error={errors.message}
          hint="Décrivez votre demande en quelques lignes."
        >
          {(aria) => (
            <textarea
              {...aria}
              name="message"
              required
              rows={5}
              value={draft.message}
              onChange={update("message")}
            />
          )}
        </ContactField>

        <SubmitButton submitting={status === "submitting"} />
      </fieldset>
    </form>
  );
};
