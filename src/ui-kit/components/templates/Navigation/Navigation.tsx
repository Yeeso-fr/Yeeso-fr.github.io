"use client";

import { clsx } from "clsx";
import { usePathname } from "next/navigation";
import { type RefObject, useCallback, useRef, useState } from "react";
import { Logo } from "@/ui-kit/components/atoms/Images/Logo";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import { ToggleAnimation } from "@/ui-kit/components/molecules/ToggleAnimation/ToggleAnimation";
import { ToggleFont } from "@/ui-kit/components/molecules/ToggleFont/ToggleFont";
import { ToggleTheme } from "@/ui-kit/components/molecules/ToggleTheme/ToggleTheme";
import { useMenuFocusTrap } from "./useMenuFocusTrap";
import "./Navigation.css";

interface NavigationProps {
  hasArticles: boolean;
}

/** Menu entries, in order; the blog only shows once it has articles. */
const NAV_LINKS: {
  href: string;
  label: string;
  ariaLabel?: string;
  needsArticles?: boolean;
}[] = [
  { href: "/programmes", label: "Nos actions" },
  { href: "/entreprises", label: "Nos prestations" },
  { href: "/a-propos", label: "À propos", ariaLabel: "À propos de Yeeso" },
  { href: "/evenements", label: "Événements" },
  { href: "/articles", label: "Blog", needsArticles: true },
  { href: "/contact", label: "Contact" },
];

const currentPage = (pathname: string | null, href: string) =>
  pathname?.startsWith(href) ? "page" : undefined;

const BurgerButton = ({
  isOpen,
  onClick,
  ref,
}: {
  isOpen: boolean;
  onClick: () => void;
  ref: RefObject<HTMLButtonElement | null>;
}) => (
  <button
    ref={ref}
    type="button"
    className="burger-button"
    onClick={onClick}
    aria-label={isOpen ? "Fermer le menu" : "Ouvrir le menu"}
    aria-expanded={isOpen}
    aria-controls="primary-navigation"
  >
    {[1, 2, 3].map((line) => (
      <span key={line} className={clsx("burger-line", isOpen && "open")} />
    ))}
  </button>
);

export const Navigation = ({ hasArticles }: NavigationProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  useMenuFocusTrap(isMenuOpen, navRef, burgerRef, closeMenu);
  const links = NAV_LINKS.filter((link) => hasArticles || !link.needsArticles);

  return (
    <header className="navigation">
      <a className="skip-link" href="#maincontent">
        Aller au contenu principal
      </a>
      <div className="container">
        <StyledLink
          href="/"
          ariaLabel="Accueil"
          className="navigation__logo-link"
          onClick={closeMenu}
          prefetch={false}
        >
          <Logo />
        </StyledLink>
        <div className="navigation__end">
          <BurgerButton
            ref={burgerRef}
            isOpen={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          />
          <nav
            ref={navRef}
            id="primary-navigation"
            aria-label="Navigation principale"
            className={clsx("nav", isMenuOpen && "open")}
          >
            <ul>
              {links.map(({ href, label, ariaLabel }) => (
                <li key={href}>
                  <StyledLink
                    href={href}
                    aria-label={ariaLabel}
                    aria-current={currentPage(pathname, href)}
                    onClick={closeMenu}
                    prefetch={false}
                  >
                    {label}
                  </StyledLink>
                </li>
              ))}
              <li>
                <StyledLink
                  href="/nous-rejoindre"
                  filled
                  brandColor="mint"
                  onClick={closeMenu}
                >
                  Adhésion &amp; Don
                </StyledLink>
              </li>
            </ul>
          </nav>
          <ToggleTheme />
        </div>
        <div className="navigation__mobile-toggles">
          <ToggleFont />
          <ToggleAnimation />
        </div>
      </div>
    </header>
  );
};
