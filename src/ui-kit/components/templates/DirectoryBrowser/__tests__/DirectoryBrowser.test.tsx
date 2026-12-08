import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";
import type { DirectoryEntry } from "@/entities/directory/directory";
import { DirectoryBrowser } from "@/ui-kit/components/templates/DirectoryBrowser/DirectoryBrowser";

const entries = [
  {
    slug: "houleymatou-balde",
    kind: "personne",
    name: "Houleymatou Baldé",
    city: "Lyon",
    roles: [{ role: "leader", detail: "Direction" }],
    why: "Pour que la tech ressemble à la société.",
  },
  {
    slug: "ada-membre",
    kind: "personne",
    name: "Ada Membre",
    city: "Rennes",
    roles: [{ role: "membre" }],
  },
  {
    slug: "entreprise-a",
    kind: "entreprise",
    name: "Entreprise A",
    roles: [{ role: "mecene" }],
  },
] as DirectoryEntry[];

/** Names on the visible profile cards. */
const cards = () =>
  [...document.querySelectorAll(".directory-card__name")].map(
    (name) => name.textContent,
  );

// jsdom has <dialog> but not its modal API: opening it is enough here.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});

describe("DirectoryBrowser", () => {
  it("shows the Bureau and the Yeeso leaders first", () => {
    render(<DirectoryBrowser entries={entries} />);
    expect(cards()).toEqual(["Houleymatou Baldé"]);
  });

  it("shows the patrons when switching to organizations", () => {
    render(<DirectoryBrowser entries={entries} />);

    fireEvent.click(screen.getByRole("button", { name: "Entreprises" }));

    expect(cards()).toEqual(["Entreprise A"]);
    expect(
      screen.queryByRole("combobox", { name: "Squad" }),
    ).not.toBeInTheDocument();
  });

  it("finds every member once the role filter is cleared", () => {
    render(<DirectoryBrowser entries={entries} />);

    fireEvent.change(screen.getByRole("combobox", { name: "Rôle" }), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByRole("searchbox", { name: "Rechercher" }), {
      target: { value: "rennes" },
    });

    expect(cards()).toEqual(["Ada Membre"]);
    expect(screen.getByText("profil", { exact: false })).toHaveTextContent(
      "1 profil",
    );
  });

  it("opens the profile in a modal dialog", () => {
    render(<DirectoryBrowser entries={entries} />);

    fireEvent.click(screen.getByRole("button", { name: /Houleymatou Baldé/ }));

    const dialog = screen.getByRole("dialog", { name: "Houleymatou Baldé" });
    expect(dialog).toHaveAttribute("open");
    expect(
      within(dialog).getByText("Pour que la tech ressemble à la société."),
    ).toBeInTheDocument();
  });
});
