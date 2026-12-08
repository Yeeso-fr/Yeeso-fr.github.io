"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL } from "@/config/social-links";
import "./ContactForm.css";

const SUBJECTS = [
  "Rejoindre l'association",
  "Devenir partenaire",
  "Presse",
  "Autre",
];

const WEB3FORMS_ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SubmitStatus = "idle" | "submitting" | "success" | "error";
type FieldErrors = Partial<
  Record<"lastName" | "firstName" | "email" | "message", string>
>;

const validate = (values: {
  lastName: string;
  firstName: string;
  email: string;
  message: string;
}): FieldErrors => {
  const errors: FieldErrors = {};

  if (!values.lastName.trim()) {
    errors.lastName = "Indiquez votre nom.";
  }

  if (!values.firstName.trim()) {
    errors.firstName = "Indiquez votre prénom.";
  }

  if (!values.email.trim()) {
    errors.email = "Indiquez votre adresse e-mail.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email =
      "Ajoutez un « @ » et un domaine, par exemple vous@exemple.fr.";
  }

  if (!values.message.trim()) {
    errors.message = "Décrivez votre demande avant d'envoyer le message.";
  }

  return errors;
};

export const ContactForm = () => {
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (status === "success") {
      successTitleRef.current?.focus();
    }
  }, [status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate({ lastName, firstName, email, message });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalidRef = validationErrors.lastName
        ? lastNameRef
        : validationErrors.firstName
          ? firstNameRef
          : validationErrors.email
            ? emailRef
            : messageRef;
      firstInvalidRef.current?.focus();
      return;
    }
    setErrors({});

    if (!WEB3FORMS_ACCESS_KEY) {
      console.error(
        "NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY is not set — contact form cannot submit.",
      );
      setStatus("error");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `[Contact Yeeso] ${subject}`,
          from_name: `${firstName.trim()} ${lastName.trim()}`,
          email,
          message,
        }),
      });
      const result = await response.json();

      if (result.success) {
        setStatus("success");
        setLastName("");
        setFirstName("");
        setEmail("");
        setSubject(SUBJECTS[0]);
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error("Contact form submission failed", error);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="contact-form framed-four-corners" role="status">
        <h2 className="contact-form__title" ref={successTitleRef} tabIndex={-1}>
          Message envoyé
        </h2>
        <p className="contact-form__status contact-form__status--success">
          Merci, votre message a bien été transmis à l'équipe Yeeso. Nous
          revenons vers vous rapidement.
        </p>
      </div>
    );
  }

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

        {status === "error" && (
          <p
            className="contact-form__status contact-form__status--error"
            role="alert"
          >
            L'envoi a échoué. Réessayez, ou écrivez-nous directement à{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        )}

        <div className="contact-form__field">
          <label htmlFor="contact-last-name">
            Nom <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-last-name"
            ref={lastNameRef}
            name="lastName"
            type="text"
            required
            autoComplete="family-name"
            value={lastName}
            aria-invalid={errors.lastName ? "true" : undefined}
            aria-describedby={
              errors.lastName ? "contact-last-name-error" : undefined
            }
            onChange={(event) => {
              setLastName(event.target.value);
              if (errors.lastName) {
                setErrors((prev) => ({ ...prev, lastName: undefined }));
              }
            }}
          />
          {errors.lastName && (
            <p
              id="contact-last-name-error"
              className="contact-form__error"
              role="alert"
            >
              {errors.lastName}
            </p>
          )}
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-first-name">
            Prénom <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-first-name"
            ref={firstNameRef}
            name="firstName"
            type="text"
            required
            autoComplete="given-name"
            value={firstName}
            aria-invalid={errors.firstName ? "true" : undefined}
            aria-describedby={
              errors.firstName ? "contact-first-name-error" : undefined
            }
            onChange={(event) => {
              setFirstName(event.target.value);
              if (errors.firstName) {
                setErrors((prev) => ({ ...prev, firstName: undefined }));
              }
            }}
          />
          {errors.firstName && (
            <p
              id="contact-first-name-error"
              className="contact-form__error"
              role="alert"
            >
              {errors.firstName}
            </p>
          )}
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-email">
            E-mail <span aria-hidden="true">*</span>
          </label>

          <input
            id="contact-email"
            ref={emailRef}
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={
              errors.email
                ? "contact-email-hint contact-email-error"
                : "contact-email-hint"
            }
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
          />
          <p id="contact-email-hint" className="contact-form__hint">
            Format attendu : vous@exemple.fr
          </p>
          {errors.email && (
            <p
              id="contact-email-error"
              className="contact-form__error"
              role="alert"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-subject">Sujet</label>
          <select
            id="contact-subject"
            name="subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          >
            {SUBJECTS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="contact-form__field">
          <label htmlFor="contact-message">
            Message <span aria-hidden="true">*</span>
          </label>

          <textarea
            id="contact-message"
            ref={messageRef}
            name="message"
            required
            rows={5}
            value={message}
            aria-invalid={errors.message ? "true" : undefined}
            aria-describedby={
              errors.message
                ? "contact-message-hint contact-message-error"
                : "contact-message-hint"
            }
            onChange={(event) => {
              setMessage(event.target.value);
              if (errors.message) {
                setErrors((prev) => ({ ...prev, message: undefined }));
              }
            }}
          />
          <p id="contact-message-hint" className="contact-form__hint">
            Décrivez votre demande en quelques lignes.
          </p>
          {errors.message && (
            <p
              id="contact-message-error"
              className="contact-form__error"
              role="alert"
            >
              {errors.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="contact-form__submit"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Envoi en cours…" : "Envoyer le message"}
        </button>
      </fieldset>
    </form>
  );
};
