/**
 * The people shown on the site. Edit here when the team changes; antenna
 * leaders are in `antenna-leaders.ts`.
 */

/** Bureau of the association (À propos page). */
export const BUREAU = [
  {
    name: "Sandrine Waleckx",
    role: "Présidente",
    job: "Soignante",
    linkedin: "https://www.linkedin.com/in/sandrine-waleckx-a1a631215/",
  },
  {
    name: "Ibrahima Bah",
    role: "Trésorier",
    job: "Consultant IT Senior",
    linkedin: "https://www.linkedin.com/in/ibrahima-amadou-bah/",
  },
  {
    name: "David Dérigent",
    role: "Vice-Président",
    job: "Architecte Solutions",
    linkedin: "https://www.linkedin.com/in/david-d%C3%A9rigent-3220981/",
  },
  {
    name: "Pauline Bicheler Diallo",
    role: "Secrétaire Générale",
    job: "Responsable Diversité et Inclusion",
    linkedin: "https://www.linkedin.com/in/paulinebicheler/",
  },
] as const;

/** One leader per squad (À propos page). */
export const SQUAD_LEADERS = [
  {
    domain: "Communication",
    name: "Virginie",
    linkedin:
      "https://www.linkedin.com/in/virginie-voyenet-%F0%9F%92%8E-59b7811/",
  },
  {
    domain: "Média et PR",
    name: "Ibrahima",
    linkedin: "https://www.linkedin.com/in/ibrahima-amadou-bah/",
  },
  {
    domain: "Stratégie",
    name: "Jeanne",
    linkedin: "https://www.linkedin.com/in/jeanne-teillac/",
  },
  {
    domain: "Sensibilisation",
    name: "Jessica",
    linkedin: "https://www.linkedin.com/in/jprot/",
  },
  {
    domain: "Animation",
    name: "Floriane",
    linkedin: "https://www.linkedin.com/in/floriane-poupeney-69800696/",
  },
  {
    domain: "Mentorat",
    name: "Marie-Laure",
    linkedin: "https://www.linkedin.com/in/marie-laure-mabongo-8463b891/",
  },
  {
    domain: "Partenariats",
    name: "Pauline",
    linkedin: "https://www.linkedin.com/in/paulinebicheler/",
  },
  {
    domain: "DAF, SI, Admin",
    name: "David",
    linkedin: "https://www.linkedin.com/in/david-d%C3%A9rigent-3220981/",
  },
  {
    domain: "Support IT",
    name: "Angélique",
    linkedin: "https://www.linkedin.com/in/angelique-henry/",
  },
] as const;

/**
 * Leaders shown in pairs, in rotation, beside Houleymatou on the home page.
 * Photos are in `public/img/photos/team/`, each with a `-sm.webp` variant;
 * `heightScale` lowers the photos framed tighter than the others.
 */
export const HOME_HERO_LEADERS = [
  {
    name: "Albane",
    role: "Leader d'antenne, Lyon",
    photo: "albane.webp",
    width: 920,
    height: 900,
    heightScale: 0.7,
  },
  {
    name: "Angélique",
    role: "Leader de squad, Support IT",
    photo: "angelique.webp",
    width: 1200,
    height: 1200,
    heightScale: 0.7,
  },
  {
    name: "Angi",
    role: "Leader d'antenne, Nantes",
    photo: "angi.webp",
    width: 1200,
    height: 1200,
    heightScale: 0.8,
  },
  {
    name: "Emmanuelle",
    role: "Leader d'antenne, Paris",
    photo: "emmanuelle.webp",
    width: 1024,
    height: 950,
    heightScale: 0.85,
  },
  {
    name: "Floriane",
    role: "Leader de squad, Animation",
    photo: "floriane.webp",
    width: 800,
    height: 800,
    heightScale: 0.7,
  },
  {
    name: "Jacqueline",
    role: "Leader d'antenne, Lille",
    photo: "jacqueline.webp",
    width: 800,
    height: 720,
    heightScale: 0.7,
  },
  {
    name: "Jeanne",
    role: "Leader de squad, Stratégie",
    photo: "jeanne.webp",
    width: 974,
    height: 900,
    heightScale: 0.6,
  },
  {
    name: "Loudie",
    role: "Leader d'antenne, Biarritz",
    photo: "loudie.webp",
    width: 1917,
    height: 1821,
    heightScale: 0.6,
  },
  {
    name: "Manon",
    role: "Leader d'antenne, Rennes",
    photo: "manon.webp",
    width: 800,
    height: 1280,
    heightScale: 1,
  },
  {
    name: "Marie-Laure",
    role: "Leader de squad, Mentorat",
    photo: "marie-laure.webp",
    width: 800,
    height: 1200,
    heightScale: 1,
  },
  {
    name: "Marie",
    role: "Leader d'antenne, Toulouse",
    photo: "marie.webp",
    width: 1200,
    height: 1200,
    heightScale: 0.68,
  },
] as const;
