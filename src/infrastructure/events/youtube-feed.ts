import { type Video, VideoSchema } from "@/entities/events/events";

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function readTag(entry: string, tag: string): string | undefined {
  const match = entry.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
  return match ? decodeXml(match[1]) : undefined;
}

/** Parses the entries of a YouTube Atom feed (channel or playlist). */
export function parseYoutubeFeed(xml: string): Video[] {
  const videos: Video[] = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = readTag(entry, "yt:videoId");
    const video = VideoSchema.safeParse({
      id,
      title: readTag(entry, "title"),
      url: id && `https://www.youtube.com/watch?v=${id}`,
      publishedAt: readTag(entry, "published"),
    });
    if (video.success) videos.push(video.data);
  }
  return videos;
}
