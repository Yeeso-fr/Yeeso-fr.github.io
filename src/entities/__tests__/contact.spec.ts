import { describe, expect, it } from "vitest";
import { validateContactMessage } from "@/entities/contact/contact";

const draft = {
  lastName: " Baldé ",
  firstName: "Houleymatou",
  email: "houleymatou@exemple.fr",
  subject: "Presse" as const,
  message: "Bonjour !",
};

describe("validateContactMessage", () => {
  it("accepts a complete message, trimmed", () => {
    expect(validateContactMessage(draft)).toEqual({
      message: { ...draft, lastName: "Baldé" },
    });
  });

  it("gives one error per missing field, blanks counting as missing", () => {
    expect(
      validateContactMessage({
        ...draft,
        lastName: "  ",
        firstName: "",
        email: "",
        message: "",
      }),
    ).toEqual({
      errors: {
        lastName: "Indiquez votre nom.",
        firstName: "Indiquez votre prénom.",
        email: "Indiquez votre adresse e-mail.",
        message: "Décrivez votre demande avant d'envoyer le message.",
      },
    });
  });

  it.each([
    "houleymatou",
    "houleymatou@exemple",
    "a b@exemple.fr",
  ])("explains what the email %s lacks", (email) => {
    expect(validateContactMessage({ ...draft, email })).toEqual({
      errors: {
        email: "Ajoutez un « @ » et un domaine, par exemple vous@exemple.fr.",
      },
    });
  });
});
