import { describe, expect, it } from "vitest";
import { parseYoutubeFeed } from "@/infrastructure/events/youtube-feed";

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
  <title>Conférences &amp; Masterclass</title>
  <entry>
    <yt:videoId>abc123</yt:videoId>
    <title>IA éthique &amp; cadre juridique [Replay]</title>
    <published>2026-09-03T14:00:38+00:00</published>
  </entry>
  <entry>
    <title>Sans identifiant</title>
    <published>2026-09-01T10:00:00+00:00</published>
  </entry>
</feed>`;

describe("parseYoutubeFeed", () => {
  it("reads entries only, skipping those without a video id", () => {
    expect(parseYoutubeFeed(feed).map((video) => video.id)).toEqual(["abc123"]);
  });

  it("decodes XML entities in titles", () => {
    expect(parseYoutubeFeed(feed)[0].title).toBe(
      "IA éthique & cadre juridique [Replay]",
    );
  });

  it("builds the watch URL from the video id", () => {
    expect(parseYoutubeFeed(feed)[0].url).toBe(
      "https://www.youtube.com/watch?v=abc123",
    );
  });
});
