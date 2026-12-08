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

  it("labels each card with the person's highest role", () => {
    render(<DirectoryBrowser entries={entries} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Rôle" }), {
      target: { value: "" },
    });

    expect(
      [...document.querySelectorAll(".directory-card__badge")].map(
        (badge) => badge.textContent,
      ),
    ).toEqual(["Yeeso leader · Direction", "Membre"]);
  });

  it("shows the patrons when switching to organizations", () => {
    render(<DirectoryBrowser entries={entries} />);

    fireEvent.click(screen.getByRole("button", { name: "Entreprises" }));

    expect(cards()).toEqual(["Entreprise A"]);
  });

  it("has no squad filter for organizations", () => {
    render(<DirectoryBrowser entries={entries} />);

    fireEvent.click(screen.getByRole("button", { name: "Entreprises" }));

    expect(
      screen.queryByRole("combobox", { name: "Squad" }),
    ).not.toBeInTheDocument();
  });

  /** Every role, then a search on « rennes ». */
  function searchEveryMemberInRennes() {
    render(<DirectoryBrowser entries={entries} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Rôle" }), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByRole("searchbox", { name: "Rechercher" }), {
      target: { value: "rennes" },
    });
  }

  it("finds every member once the role filter is cleared", () => {
    searchEveryMemberInRennes();

    expect(cards()).toEqual(["Ada Membre"]);
  });

  it("counts the profiles found", () => {
    searchEveryMemberInRennes();

    expect(screen.getByText("profil", { exact: false })).toHaveTextContent(
      "1 profil",
    );
  });

  function openHouleymatou() {
    render(<DirectoryBrowser entries={entries} />);
    fireEvent.click(screen.getByRole("button", { name: /Houleymatou Baldé/ }));
    return screen.getByRole("dialog", { name: "Houleymatou Baldé" });
  }

  it("opens the profile in a modal dialog", () => {
    expect(openHouleymatou()).toHaveAttribute("open");
  });

  it("shows why the person supports Yeeso in the profile", () => {
    expect(
      within(openHouleymatou()).getByText(
        "Pour que la tech ressemble à la société.",
      ),
    ).toBeInTheDocument();
  });
});
