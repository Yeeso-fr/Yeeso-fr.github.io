import {
  faArrowRightLong,
  faHeart,
  faLocationDot,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { basePath } from "@/config/site";
import { MEETUP_URL, NEWSLETTER_URL } from "@/config/social-links";
import { Icon } from "@/ui-kit/components/atoms/Icon/Icon";
import { Badge } from "@/ui-kit/components/molecules/Badge/Badge";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import type { UpcomingEvent } from "@/usecases/events";
import "./EventsUpcomingSection.css";

const MEMBERS_ONLY_LABEL =
  "Événement en non-mixité choisie : réservé aux adhérent·es";

/**
 * Legend marker: the heart on the same green pill as the "♥ S'inscrire"
 * button of non-mixed events, so the two read as one sign. Decorative: the
 * text next to it carries the meaning.
 */
const MembersOnlyMarker = () => (
  <span className="members-only-marker" aria-hidden="true">
    <Icon icon={faHeart} />
  </span>
);

type EventsUpcomingSectionProps = {
  events: UpcomingEvent[];
};

// Event dates are Paris wall-clock times without offset: parseISO reads them
// as local time and format prints the same fields back, whatever the build
// machine's time zone.
const formatTime = (dateTime: string) =>
  format(parseISO(dateTime), "H'h'mm", { locale: fr });

/** "SFEIR Lille" in "Lille" → "SFEIR Lille"; otherwise "Venue, City". */
const formatPlace = (venue?: string, city?: string) => {
  if (!venue) return city;
  if (!city || venue.toLowerCase().includes(city.toLowerCase())) return venue;
  return `${venue}, ${city}`;
};

const EventPlace = ({ event }: { event: UpcomingEvent }) => {
  if (event.isOnline) {
    return (
      <p className="event-card__place">
        <Icon icon={faVideo} />
        En ligne
      </p>
    );
  }
  const place = formatPlace(event.venue, event.city);
  if (!place) return null;
  return (
    <p className="event-card__place">
      <Icon icon={faLocationDot} />
      {place}
    </p>
  );
};

/** The Meetup visual, or a date block when there is none (the visual
 *  already carries its own title and branding). */
const EventMedia = ({ event }: { event: UpcomingEvent }) => (
  <div className="event-card__media">
    {event.image ? (
      <img
        className="event-card__image"
        src={`${basePath}${event.image}`}
        alt=""
        width={676}
        height={380}
        loading="lazy"
        decoding="async"
      />
    ) : (
      <time
        className="event-card__date"
        dateTime={event.startsAt}
        aria-hidden="true"
      >
        <span className="event-card__day">
          {format(parseISO(event.startsAt), "d", { locale: fr })}
        </span>
        <span className="event-card__month">
          {format(parseISO(event.startsAt), "MMM", { locale: fr })}
        </span>
      </time>
    )}
  </div>
);

const RegisterLink = ({ event }: { event: UpcomingEvent }) => (
  <StyledLink
    href={event.url}
    filled
    brandColor="mint"
    className="event-card__link"
    ariaLabel={`: ${event.title}${
      event.isMembersOnly ? ` (${MEMBERS_ONLY_LABEL})` : ""
    }`}
  >
    {event.isMembersOnly && <Icon icon={faHeart} />}
    S'inscrire
  </StyledLink>
);

const EventCard = ({ event }: { event: UpcomingEvent }) => (
  <li className="event-card">
    <EventMedia event={event} />
    <div className="event-card__body">
      {event.tag && (
        <div className="event-card__badges">
          <Badge>{event.tag}</Badge>
        </div>
      )}
      <h3 className="event-card__title">{event.title}</h3>
      <p className="event-card__when">
        {format(parseISO(event.startsAt), "EEEE d MMMM yyyy", { locale: fr })},{" "}
        {formatTime(event.startsAt)} à {formatTime(event.endsAt)}
      </p>
      <EventPlace event={event} />
      {event.summary && <p className="event-card__summary">{event.summary}</p>}
    </div>
    <RegisterLink event={event} />
  </li>
);

export const EventsUpcomingSection = ({
  events,
}: EventsUpcomingSectionProps) => {
  return (
    <section
      className="events-upcoming-section"
      id="prochains-evenements"
      aria-labelledby="events-upcoming-title"
    >
      <div className="container">
        <span className="section-eyebrow">Meetup</span>
        <h2 id="events-upcoming-title" className="events-section__title">
          Nos prochains rendez-vous
        </h2>
        <p className="events-section__lead">
          IT Women Talks, cafés networking, masterclasses : nos événements sont
          ouverts à toutes et tous, en ligne ou près de chez vous.
        </p>
        <div className="events-upcoming-section__legend">
          <MembersOnlyMarker />
          <span>{MEMBERS_ONLY_LABEL}</span>
          <StyledLink
            href="/nous-rejoindre"
            filled
            brandColor="mint"
            prefetch={false}
          >
            Devenir adhérent·e
          </StyledLink>
        </div>

        {events.length > 0 ? (
          <ul className="events-upcoming-section__list">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </ul>
        ) : (
          <p className="events-upcoming-section__empty">
            Aucun événement n'est programmé pour le moment. Rejoignez notre
            groupe Meetup pour être prévenu·e des prochains.
          </p>
        )}

        <footer className="events-upcoming-section__actions">
          <StyledLink href={MEETUP_URL} filled brandColor="mint">
            Voir tous nos événements sur Meetup <Icon icon={faArrowRightLong} />
          </StyledLink>
          <StyledLink href={NEWSLETTER_URL} bordered>
            Recevoir la newsletter
          </StyledLink>
        </footer>
      </div>
    </section>
  );
};
