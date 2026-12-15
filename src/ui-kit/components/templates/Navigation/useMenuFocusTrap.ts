import { type RefObject, useEffect } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Tab past the last control goes back to the first, and Shift+Tab the other way. */
function loopFocus(event: KeyboardEvent, focusables: HTMLElement[]): void {
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const target = event.shiftKey ? last : first;
  const edge = event.shiftKey ? first : last;
  if (document.activeElement !== edge) return;
  event.preventDefault();
  target.focus();
}

function handleMenuKey(
  event: KeyboardEvent,
  focusables: HTMLElement[],
  onEscape: () => void,
): void {
  if (event.key === "Tab") loopFocus(event, focusables);
  if (event.key !== "Escape") return;
  event.preventDefault();
  onEscape();
}

/** Starts the trap; returns the function that stops it. */
function trapFocus(
  nav: HTMLElement,
  burger: HTMLButtonElement,
  close: () => void,
): () => void {
  // The burger button toggles into the close control, so it stays part of
  // the trapped loop (first) alongside the menu links (last = last link) —
  // otherwise Tab/Shift+Tab can never reach it back once inside the menu.
  const links = Array.from(
    nav.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  );
  const focusables = [burger, ...links];
  links[0]?.focus();

  const handleKeyDown = (event: KeyboardEvent) =>
    handleMenuKey(event, focusables, () => {
      close();
      burger.focus();
    });

  document.addEventListener("keydown", handleKeyDown);
  return () => document.removeEventListener("keydown", handleKeyDown);
}

/**
 * While the mobile menu is open, keeps keyboard focus inside it, and
 * Escape closes it and gives the focus back to the burger button.
 */
export function useMenuFocusTrap(
  isOpen: boolean,
  navRef: RefObject<HTMLElement | null>,
  burgerRef: RefObject<HTMLButtonElement | null>,
  close: () => void,
): void {
  useEffect(() => {
    const nav = navRef.current;
    const burger = burgerRef.current;
    if (!isOpen || !nav || !burger) return;
    return trapFocus(nav, burger, close);
  }, [isOpen, navRef, burgerRef, close]);
}
