import type { DirectoryEntry } from "@/usecases/directory-filters";

const basePath = process.env.PAGES_BASE_PATH ?? "";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

/** Round photo for a person, square logo for an organization; initials
 *  when there is none. Decorative: the name is always next to it. */
export const DirectoryAvatar = ({
  entry,
  size,
}: {
  entry: DirectoryEntry;
  size: "sm" | "lg";
}) => {
  const classes = [
    "directory-avatar",
    `directory-avatar--${size}`,
    entry.kind === "entreprise" && "directory-avatar--logo",
  ]
    .filter(Boolean)
    .join(" ");
  return entry.photo ? (
    <img className={classes} src={`${basePath}${entry.photo}`} alt="" />
  ) : (
    <span
      className={`${classes} directory-avatar--initials`}
      aria-hidden="true"
    >
      {initials(entry.name)}
    </span>
  );
};
