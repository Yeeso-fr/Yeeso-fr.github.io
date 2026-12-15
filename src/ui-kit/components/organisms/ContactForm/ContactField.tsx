import type { ReactNode } from "react";

type AriaProps = {
  id: string;
  "aria-invalid"?: "true";
  "aria-describedby"?: string;
};

type ContactFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** Renders the control, given the attributes linking it to its label, hint and error. */
  children: (aria: AriaProps) => ReactNode;
};

const describedBy = (id: string, hint?: string, error?: string) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") ||
  undefined;

/** A required field: label, control, optional hint and error message. */
export const ContactField = ({
  id,
  label,
  error,
  hint,
  children,
}: ContactFieldProps) => (
  <div className="contact-form__field">
    <label htmlFor={id}>
      {label} <span aria-hidden="true">*</span>
    </label>
    {children({
      id,
      "aria-invalid": error ? "true" : undefined,
      "aria-describedby": describedBy(id, hint, error),
    })}
    {hint && (
      <p id={`${id}-hint`} className="contact-form__hint">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} className="contact-form__error" role="alert">
        {error}
      </p>
    )}
  </div>
);
