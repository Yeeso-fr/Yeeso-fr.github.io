import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DirectoryEntrySchema } from "@/entities/directory/directory";
import { DirectoryBrowser } from "@/ui-kit/components/templates/DirectoryBrowser/DirectoryBrowser";

const entries = [
  {
    slug: "houleymatou-balde",
    kind: "personne",
    name: "Houleymatou Baldé",
    job: "Fondatrice",
    city: "Lyon",
    roles: [{ role: "bureau", detail: "Présidente" }, { role: "membre" }],
    why: "Pour que la tech ressemble à la société.",
  },
  {
    slug: "ada-leader",
    kind: "personne",
    name: "Ada Leader",
    city: "Rennes",
    roles: [{ role: "leader", detail: "Antenne Rennes" }],
  },
  {
    slug: "entreprise-a",
    kind: "entreprise",
    name: "Entreprise A",
    roles: [{ role: "mecene" }],
  },
].map((entry) => DirectoryEntrySchema.parse(entry));

const meta: Meta<typeof DirectoryBrowser> = {
  title: "Templates/Directory Browser",
  component: DirectoryBrowser,
  args: { entries },
};

export default meta;
type Story = StoryObj<typeof DirectoryBrowser>;

export const Default: Story = {};

/** Opens the first profile, as a visitor clicking its card. */
async function openProfile(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const card = canvas.getByRole("button", { name: /Houleymatou Baldé/ });
  await userEvent.click(card);
  const dialog = await canvas.findByRole("dialog", {
    name: "Houleymatou Baldé",
  });
  return { card, dialog: dialog as HTMLDialogElement };
}

/** A card opens the profile in a modal dialog. */
export const OpensProfile: Story = {
  play: async ({ canvasElement }) => {
    const { dialog } = await openProfile(canvasElement);
    await expect(dialog).toHaveAttribute("open");
  },
};

/**
 * The close button closes the profile and gives the focus back to its card.
 * Escape does the same, but needs a real key press, which this test cannot
 * send: it is checked by Playwright (tests/directory.spec.ts).
 */
export const CloseButtonClosesProfile: Story = {
  play: async ({ canvasElement }) => {
    const { card, dialog } = await openProfile(canvasElement);

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Fermer" }),
    );

    await waitFor(() =>
      expect({
        open: dialog.open,
        focusOnCard: document.activeElement === card,
      }).toEqual({ open: false, focusOnCard: true }),
    );
  },
};
