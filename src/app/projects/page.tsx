import type { Metadata } from "next";
import Corners from "../Corners";
import Nav from "../Nav";
import JsonLd, { PERSON_REF } from "../JsonLd";
import { NAME } from "../data/profile";
import { PROJECTS, plainDescription, projectSlug } from "../data/projects";
import { SITE_URL } from "../site";
import { getWriteups } from "../data/writeups";
import Row from "./Row";
import WriteupGrid from "./WriteupGrid";

export const metadata: Metadata = {
    title: "Projects",
    description: `Projects by ${NAME}: ${PROJECTS.filter((p) => !/website/i.test(p.name))
        .slice(0, 6)
        .map((p) => p.name)
        .join(", ")} and more, with code on GitHub.`,
    alternates: {
        canonical: "/projects",
        types: { "application/rss+xml": [{ url: "/feed.xml", title: NAME }] },
    },
};

const JSON_LD = {
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/projects`,
    url: `${SITE_URL}/projects`,
    name: `Projects by ${NAME}`,
    author: PERSON_REF,
    about: PERSON_REF,
    mainEntity: {
        "@type": "ItemList",
        itemListElement: PROJECTS.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
                "@type": "SoftwareSourceCode",
                "@id": `${SITE_URL}/projects#${projectSlug(p.name)}`,
                name: p.name,
                description: plainDescription(p.description),
                url: p.live?.href ?? `${SITE_URL}/projects#${projectSlug(p.name)}`,
                codeRepository: p.github,
                programmingLanguage: p.stack,
                dateCreated: p.date,
                author: PERSON_REF,
                ...(p.writeup && { subjectOf: `${SITE_URL}/projects/${p.writeup}` }),
            },
        })),
    },
};

export default async function Projects() {
    const writeups = await getWriteups();
    return (
        <main className="relative h-dvh overflow-hidden">
            <JsonLd data={JSON_LD} />
            <h1 className="sr-only">Projects by {NAME}</h1>
            <div className="feed-fade no-scrollbar absolute inset-0 overflow-y-auto">
                <div className="mx-auto max-w-2xl px-8 pt-24 pb-24 sm:pt-20">
                    <WriteupGrid writeups={writeups} />
                    <ul className={writeups.length ? "mt-12" : ""}>
                        {PROJECTS.map((p) => (
                            <Row key={p.name} project={p} />
                        ))}
                    </ul>
                </div>
            </div>
            <Nav />
            <Corners />
        </main>
    );
}
