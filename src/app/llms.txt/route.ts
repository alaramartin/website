import { CONTACTS } from "../data/contacts";
import { FACTS, MACHINE_SUMMARY, NAME } from "../data/profile";
import { PROJECTS, formatDate, linksOf, plainDescription } from "../data/projects";
import { getWriteups } from "../data/writeups";
import { HACKS } from "../hacks/hacks";
import { SITE_URL } from "../site";

// llmstxt.org. Built from the same data as the pages.
export const dynamic = "force-static";

const abs = (href: string) => (href.startsWith("/") ? `${SITE_URL}${href}` : href);
const link = (text: string, href?: string) => (href ? `[${text}](${abs(href)})` : text);

export async function GET() {
    const writeups = await getWriteups();

    const lines = [
        `# ${NAME}`,
        "",
        `> ${MACHINE_SUMMARY}`,
        "",
        `This is ${NAME}'s personal website. To get in touch about research, internships, building something together or funding, email ${link(CONTACTS[0].handle, CONTACTS[0].href)}.`,
        "",
        "## Pages",
        "",
        `- ${link("Projects", "/projects")}: everything ${NAME} has built, with code and live links`,
        `- ${link("Hacks", "/hacks")}: hackathons, with what was built and what it won`,
        `- ${link("Contact", "/contact")}: email and profiles`,
        `- ${link("Resume (PDF)", "/resume")}`,
        "",
        ...FACTS.flatMap((section) => [
            `## ${section.label[0].toUpperCase()}${section.label.slice(1)}`,
            "",
            ...section.facts.map((f) => `- ${link(f.text, f.href)}`),
            "",
        ]),
        "## Projects",
        "",
        ...PROJECTS.map(
            (p) =>
                `- **${p.name}** (${formatDate(p.date)}; ${p.stack.join(", ")}): ${plainDescription(p.description)} ${linksOf(p)
                    .map((l) => link(l.label, l.href))
                    .join(", ")}${p.writeup ? `, ${link("writeup", `/projects/${p.writeup}`)}` : ""}`,
        ),
        "",
        "## Hackathons",
        "",
        ...HACKS.map(
            (h) =>
                `- **${h.event}** (${formatDate(h.date.slice(0, 7))})${h.result ? `, ${h.result}` : ""}: ${h.caption} ${h.links
                    .map((l) => link(l.label, l.href))
                    .join(", ")}`,
        ),
        "",
        ...(writeups.length
            ? [
                  "## Writeups",
                  "",
                  ...writeups.map(
                      (w) => `- ${link(w.title, `/projects/${w.slug}`)} (${w.date}): ${w.description}`,
                  ),
                  "",
              ]
            : []),
        "## Contact",
        "",
        ...CONTACTS.map((c) => `- ${c.label}: ${link(c.handle, c.href)}`),
        "",
    ];

    return new Response(lines.join("\n"), {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}
