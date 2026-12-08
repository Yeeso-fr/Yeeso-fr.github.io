import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The access key is read when the module loads: stub it, then import.
async function renderForm() {
  vi.stubEnv("NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY", "test-key");
  vi.resetModules();
  const { ContactForm } = await import(
    "@/ui-kit/components/organisms/ContactForm/ContactForm"
  );
  render(<ContactForm />);
}

const field = (name: string) => screen.getByRole("textbox", { name });

const type = (name: string, value: string) =>
  fireEvent.change(field(name), { target: { value } });

const fillValidForm = () => {
  type("Nom", "Baldé");
  type("Prénom", "Houleymatou");
  type("E-mail", "houleymatou@exemple.fr");
  type("Message", "Bonjour !");
};

const send = () =>
  fireEvent.click(screen.getByRole("button", { name: "Envoyer le message" }));

const web3forms = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", web3forms);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  web3forms.mockReset();
});

describe("ContactForm", () => {
  it("lists every missing field and focuses the first one", async () => {
    await renderForm();

    send();

    expect(
      screen.getAllByRole("alert").map((error) => error.textContent),
    ).toEqual([
      "Indiquez votre nom.",
      "Indiquez votre prénom.",
      "Indiquez votre adresse e-mail.",
      "Décrivez votre demande avant d'envoyer le message.",
    ]);
  });

  it("focuses the first missing field", async () => {
    await renderForm();

    send();

    expect(field("Nom")).toHaveFocus();
  });

  it("sends nothing while a field is missing", async () => {
    await renderForm();

    send();

    expect(web3forms).not.toHaveBeenCalled();
  });

  it("explains what a malformed email lacks", async () => {
    await renderForm();
    fillValidForm();
    type("E-mail", "houleymatou");

    send();

    expect(screen.getByRole("alert")).toHaveTextContent("Ajoutez un « @ »");
  });

  it("focuses the malformed email", async () => {
    await renderForm();
    fillValidForm();
    type("E-mail", "houleymatou");

    send();

    expect(field("E-mail")).toHaveFocus();
  });

  it("clears a field's error as soon as it is corrected", async () => {
    await renderForm();
    send();

    type("Nom", "Baldé");

    expect(screen.queryByText("Indiquez votre nom.")).not.toBeInTheDocument();
  });

  async function sendValidMessage() {
    web3forms.mockResolvedValue(Response.json({ success: true }));
    await renderForm();
    fillValidForm();
    fireEvent.change(screen.getByRole("combobox", { name: "Sujet" }), {
      target: { value: "Presse" },
    });
    send();
    return screen.findByRole("heading", { name: "Message envoyé" });
  }

  it("confirms the message was sent, with focus on the confirmation", async () => {
    expect(await sendValidMessage()).toHaveFocus();
  });

  it("sends the message to Web3Forms", async () => {
    await sendValidMessage();

    expect(JSON.parse(web3forms.mock.calls[0][1].body)).toEqual({
      access_key: "test-key",
      subject: "[Contact Yeeso] Presse",
      from_name: "Houleymatou Baldé",
      email: "houleymatou@exemple.fr",
      message: "Bonjour !",
    });
  });

  async function failToSend() {
    web3forms.mockResolvedValue(Response.json({ success: false }));
    await renderForm();
    fillValidForm();
    send();
    return screen.findByRole("alert");
  }

  it("says when sending fails", async () => {
    expect(await failToSend()).toHaveTextContent("L'envoi a échoué");
  });

  it("offers the email address when sending fails", async () => {
    await failToSend();

    expect(screen.getByRole("link", { name: /contact@yeeso/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^mailto:/),
    );
  });
});
