"use client";

import { clsx } from "clsx";
import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { basePath } from "@/config/site";
import { Badge } from "@/ui-kit/components/molecules/Badge/Badge";
import { ScrollCue } from "@/ui-kit/components/molecules/ScrollCue/ScrollCue";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import { Ticker } from "@/ui-kit/components/molecules/Ticker/Ticker";
import "./HomeHero.css";

const TICKER_ITEMS = [
  "Rôles modèles",
  "IT Women Network",
  "Confiance",
  "Éducation",
  "Mixité",
  "Mentorat",
  "Élargir le champ des possibles",
];

const LEADERS = [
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

const ROTATE_INTERVAL_MS = 10_000;

/**
 * Excludes the currently-shown pair so every rotation swaps both photos —
 * otherwise a plain random draw can re-pick one of the current two by
 * chance, making it look like only one side changed.
 */
function pickTwoDistinctIndexes(
  length: number,
  exclude: readonly number[] = [],
): [number, number] {
  if (length < 2) {
    throw new Error("pickTwoDistinctIndexes requires at least 2 items");
  }

  const pool = Array.from({ length }, (_, i) => i).filter(
    (i) => !exclude.includes(i),
  );
  // If excluding the current pair leaves fewer than 2 candidates, fall back
  // to the full set so we can still pick two distinct indexes.
  const candidates =
    pool.length >= 2 ? pool : Array.from({ length }, (_, i) => i);

  const firstPoolIndex = Math.floor(Math.random() * candidates.length);
  const [first] = candidates.splice(firstPoolIndex, 1);
  const second = candidates[Math.floor(Math.random() * candidates.length)];
  return [first, second];
}

type Leader = (typeof LEADERS)[number];

const teamPhoto = (file: string) => `${basePath}/img/photos/team/${file}`;

const SidePhoto = ({
  leader,
  side,
}: {
  leader: Leader;
  side: "left" | "right";
}) => (
  <figure
    className={clsx(
      "home-hero__photo home-hero__photo--side",
      `home-hero__photo--${side}`,
      leader.heightScale < 1 && "home-hero__photo--compact",
    )}
    style={{ "--photo-scale": leader.heightScale } as CSSProperties}
  >
    <img
      src={teamPhoto(leader.photo)}
      srcSet={`${teamPhoto(leader.photo.replace(".webp", "-sm.webp"))} 432w, ${teamPhoto(leader.photo)} 680w`}
      sizes="(min-width: 992px) 340px, 216px"
      alt={`${leader.name}, ${leader.role}`}
      width={leader.width}
      height={leader.height}
      className="home-hero__image"
    />
  </figure>
);

export const HomeHero = () => {
  // null until the client picks a random pair. The static/server HTML has
  // no random pair to render, so the side photos simply aren't rendered
  // yet (only Houleymatou's static main photo is) — rather than rendering
  // a fixed placeholder pair that would flash on screen before swapping to
  // the random one once JS runs, which read as a flicker.
  const [pair, setPair] = useState<[number, number] | null>(null);

  useLayoutEffect(() => {
    setPair((current) => pickTwoDistinctIndexes(LEADERS.length, current ?? []));
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      // Skip the rotation while the user has paused animations (SC 2.2.2) —
      // checked live on every tick so a mid-session toggle takes effect
      // immediately, without needing to restart the timer.
      if (
        document.documentElement.getAttribute("data-animations") === "paused"
      ) {
        return;
      }
      setPair((current) =>
        pickTwoDistinctIndexes(LEADERS.length, current ?? []),
      );
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const [left, right] = pair ? [LEADERS[pair[0]], LEADERS[pair[1]]] : [];

  return (
    <div className="home-hero-block">
      <section className="home-hero" aria-labelledby="yeeso-title">
        <div className="home-hero__wrapper">
          <div className="home-hero__main">
            <Badge filled color="var(--color-lightgreen)">
              Association loi 1901
            </Badge>
            <h1 id="yeeso-title" className="home-hero__title">
              L'avenir&nbsp;de&nbsp;l'IT{" "}
              <span className="home-hero__title-highlight">
                avec&nbsp;les&nbsp;femmes
              </span>
            </h1>
            <p className="home-hero__lead">
              Rendre le monde de l'IT plus juste, quel que soit le genre, en
              apprenant à toutes et à tous à croire en soi et en les autres, dès
              la scolarisation et dans la vie des organisations.
            </p>
            <div className="home-hero__cta">
              <StyledLink href="/programmes" filled={true}>
                Découvrir nos programmes
              </StyledLink>
              <StyledLink href="/entreprises" bordered={true}>
                Devenir partenaire
              </StyledLink>
            </div>
          </div>
          <div className="home-hero__aside">
            <div className="home-hero__photo-group">
              {left && (
                <SidePhoto
                  key={`left-${left.photo}`}
                  leader={left}
                  side="left"
                />
              )}

              <figure className="home-hero__photo home-hero__photo--main">
                <img
                  src={`${basePath}/img/photos/team/houleymatou-hero.webp`}
                  alt="Houleymatou Baldé, fondatrice de Yeeso"
                  width={840}
                  height={1120}
                  className="home-hero__image"
                />
              </figure>

              {right && (
                <SidePhoto
                  key={`right-${right.photo}`}
                  leader={right}
                  side="right"
                />
              )}
            </div>
          </div>
        </div>
      </section>
      <Ticker items={TICKER_ITEMS} />
      <div className="home-hero-block__fill" aria-hidden="true" />
      <div className="home-hero-block__spacer">
        <ScrollCue href="#constat" ariaLabel="Aller à la section suivante" />
      </div>
    </div>
  );
};
