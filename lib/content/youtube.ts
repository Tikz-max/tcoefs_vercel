import { featuredVideos, YOUTUBE_CHANNEL, type Video } from "@/lib/content/videos";

// Latest uploads from the Centre's YouTube channel, read from the channel's
// public RSS feed (no API key). Set YOUTUBE_CHANNEL_ID (starts with "UC") to
// skip looking it up from the channel page. Falls back to lib/content/videos.ts.

const REVALIDATE = 3600;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

async function channelId(): Promise<string | null> {
  if (process.env.YOUTUBE_CHANNEL_ID) return process.env.YOUTUBE_CHANNEL_ID;
  try {
    const res = await fetch(YOUTUBE_CHANNEL, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) });
    const html = await res.text();
    return html.match(/"(?:externalId|channelId)":"(UC[\w-]{22})"/)?.[1] ?? html.match(/channel\/(UC[\w-]{22})/)?.[1] ?? null;
  } catch {
    return null;
  }
}

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export async function getVideos(): Promise<Video[]> {
  try {
    const id = await channelId();
    if (!id) return featuredVideos;
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, {
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return featuredVideos;
    const xml = await res.text();
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
    const videos = entries
      .map((e) => {
        const vid = e.match(/<yt:videoId>([^<]+)</)?.[1];
        const title = e.match(/<title>([^<]*)</)?.[1];
        const published = e.match(/<published>([^<]+)</)?.[1];
        const description = e.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1];
        if (!vid || !title) return null;
        const d = published ? new Date(published) : null;
        return {
          id: vid,
          title: decode(title),
          date: d ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : undefined,
          description: description ? decode(description).split("\n")[0].slice(0, 200) : undefined,
        } satisfies Video;
      })
      .filter(Boolean) as Video[];
    if (videos.length === 0) return featuredVideos;
    // Keep the curated titles for known films, and any curated film missing from the feed.
    const merged = videos.map((v) => featuredVideos.find((f) => f.id === v.id) ?? v);
    for (const f of featuredVideos) if (!merged.some((v) => v.id === f.id)) merged.push(f);
    return merged;
  } catch {
    return featuredVideos;
  }
}
