import {
  ADOD_URL,
  BECOMTECH_URL,
  CEGID_URL,
  CMQ_IED_URL,
  EPSI_URL,
  FEMMES_NUMERIQUE_URL,
  FONDATION_DE_FRANCE_URL,
  FONDATION_EMERGENCE_URL,
  INOVEN_URL,
  NOVODEV_URL,
  REVELLES_URL,
  RONALPIA_URL,
  SHODO_URL,
  TECH_SHOW_PARIS_URL,
} from "./social-links";

/**
 * Partners shown in the home page ticker, in order. Logos are in
 * `public/img/logos/`; `width` and `height` are the logo file's own size.
 */
export type Partner = {
  name: string;
  logo: string;
  width: number;
  height: number;
  href?: string;
};

export const PARTNERS: Partner[] = [
  {
    name: "Fondation de France",
    logo: "associations/fondation-de-france.webp",
    width: 1280,
    height: 1280,
    href: FONDATION_DE_FRANCE_URL,
  },
  {
    name: "Éducation nationale",
    logo: "ecoles/CMQ-IED.webp",
    width: 1360,
    height: 183,
    href: CMQ_IED_URL,
  },
  {
    name: "Cegid",
    logo: "entreprises/cegid.webp",
    width: 609,
    height: 249,
    href: CEGID_URL,
  },
  {
    name: "Shodo Lyon",
    logo: "entreprises/shodo-lyon.webp",
    width: 400,
    height: 400,
    href: SHODO_URL,
  },
  {
    name: "Adod",
    logo: "entreprises/Adod.svg",
    width: 132,
    height: 61,
    href: ADOD_URL,
  },
  {
    name: "Inoven",
    logo: "entreprises/inoven.webp",
    width: 600,
    height: 600,
    href: INOVEN_URL,
  },
  {
    name: "Novodev",
    logo: "entreprises/novodev.webp",
    width: 983,
    height: 226,
    href: NOVODEV_URL,
  },
  {
    name: "Epsi",
    logo: "ecoles/epsi.webp",
    width: 411,
    height: 216,
    href: EPSI_URL,
  },
  {
    name: "Femmes@Numérique",
    logo: "associations/femmes-at-numerique.webp",
    width: 236,
    height: 56,
    href: FEMMES_NUMERIQUE_URL,
  },
  {
    name: "BECOMTECH",
    logo: "associations/becometech.webp",
    width: 400,
    height: 87,
    href: BECOMTECH_URL,
  },
  {
    name: "Rev'elles",
    logo: "associations/rev-elles.webp",
    width: 750,
    height: 562,
    href: REVELLES_URL,
  },
  {
    name: "Ronalpia",
    logo: "associations/ronalpia.webp",
    width: 3528,
    height: 1668,
    href: RONALPIA_URL,
  },
  {
    name: "Fondation émergence",
    logo: "associations/fondation-emergences.webp",
    width: 1501,
    height: 410,
    href: FONDATION_EMERGENCE_URL,
  },
  {
    name: "Tech Show Paris",
    logo: "associations/tech-show-paris-black.webp",
    width: 1600,
    height: 456,
    href: TECH_SHOW_PARIS_URL,
  },
];
