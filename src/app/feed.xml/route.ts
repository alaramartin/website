import { EMAIL, NAME, SUMMARY } from "../data/profile";
import { getWriteups } from "../data/writeups";
import { SITE_URL } from "../site";

export const dynamic = "force-static";

const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const rfc822 = (date: string) => new Date(`${date}T00:00:00Z`).toUTCString();

export async function GET() {
    const writeups = await getWriteups();
    const items = writeups
        .map((w) => {
            const url = `${SITE_URL}/projects/${w.slug}`;
            return `    <item>
      <title>${esc(w.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(w.date)}</pubDate>
      <description>${esc(w.description)}</description>
      <author>${EMAIL} (${NAME})</author>
    </item>`;
        })
        .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${NAME}</title>
    <link>${SITE_URL}</link>
    <description>${esc(SUMMARY)}</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${writeups[0] ? `    <lastBuildDate>${rfc822(writeups[0].updated ?? writeups[0].date)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

    return new Response(xml, {
        headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
    });
}
