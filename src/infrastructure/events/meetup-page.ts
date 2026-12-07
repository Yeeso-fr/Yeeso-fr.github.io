import {
  type MeetupEventDetails,
  MeetupEventDetailsSchema,
} from "@/entities/events/events";

/** Third-party JSON: every field is checked before use. */
type JsonLdEvent = {
  "@type"?: unknown;
  eventAttendanceMode?: unknown;
  image?: unknown;
  location?: {
    "@type"?: unknown;
    name?: unknown;
    address?: { addressLocality?: unknown };
  };
};

const asString = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

function findJsonLdEvent(html: string): JsonLdEvent | undefined {
  const scripts = html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  );
  for (const [, json] of scripts) {
    try {
      const data: unknown = JSON.parse(json);
      const items = Array.isArray(data) ? data : [data];
      const event = items.find(
        (item): item is JsonLdEvent =>
          typeof item === "object" && item?.["@type"] === "Event",
      );
      if (event) return event;
    } catch {
      // Not every JSON-LD block is valid JSON: skip it.
    }
  }
  return undefined;
}

/** Meetup lists square, 4:3 and 16:9 crops: the 16:9 one suits a card. */
function pickImage(image: unknown): string | undefined {
  const images = (Array.isArray(image) ? image : [image])
    .map((item) =>
      typeof item === "object" && item !== null && "url" in item
        ? item.url
        : item,
    )
    .filter((url): url is string => typeof url === "string");
  return images.find((url) => url.includes("676x380")) ?? images[0];
}

/** Reads venue, attendance mode and picture from a Meetup event page. */
export function parseMeetupEventPage(
  html: string,
): MeetupEventDetails | undefined {
  const event = findJsonLdEvent(html);
  if (!event) return undefined;
  const mode = asString(event.eventAttendanceMode);
  const isOnline = mode
    ? mode.endsWith("OnlineEventAttendanceMode")
    : event.location?.["@type"] === "VirtualLocation";
  const location = typeof event.location === "object" ? event.location : {};
  const details = MeetupEventDetailsSchema.safeParse({
    isOnline,
    venue: isOnline ? undefined : asString(location?.name),
    city: isOnline ? undefined : asString(location?.address?.addressLocality),
    imageUrl: pickImage(event.image),
  });
  return details.success ? details.data : undefined;
}
