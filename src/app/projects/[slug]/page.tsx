import type { Metadata } from "next";
import Link from "next/link";
import Corners from "../../Corners";
import Nav from "../../Nav";
import { linksOf, PROJECTS } from "../../data/projects";
import { formatWriteupDate, getWriteup, writeupSlugs } from "../../data/writeups";

// One page per writeup (src/writeups/<slug>.mdx). If a project points at it with
// `writeup: "<slug>"`, that project's links show under the title.
export function generateStaticParams() {
    return writeupSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
    params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
    const { slug } = await params;
    const { meta } = await getWriteup(slug);
    return {
        title: meta.title,
        description: meta.description,
        alternates: { canonical: `/projects/${slug}` },
        openGraph: {
            type: "article",
            title: meta.title,
            description: meta.description,
            publishedTime: meta.date,
        },
    };
}

export default async function Writeup({
    params,
}: PageProps<"/projects/[slug]">) {
    const { slug } = await params;
    const { Body, meta } = await getWriteup(slug);
    const project = PROJECTS.find((p) => p.writeup === slug);

    return (
        <main className="relative h-dvh overflow-hidden">
            <div className="feed-fade no-scrollbar absolute inset-0 overflow-y-auto">
                <article className="mx-auto max-w-2xl px-8 pt-24 pb-24 sm:pt-20">
                    <Link
                        href="/projects"
                        className="hack-link font-mono text-sm text-[var(--muted)] opacity-80"
                    >
                        {"←"} projects
                    </Link>
                    <h1 className="mt-6 text-3xl">{meta.title}</h1>
                    <p className="mt-3 flex flex-wrap gap-x-4 font-mono text-sm text-[var(--muted)]">
                        <time dateTime={meta.date} className="opacity-70">
                            {formatWriteupDate(meta.date)}
                        </time>
                        {project &&
                            linksOf(project).map(({ label, href }) => (
                                <a
                                    key={href}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hack-link"
                                >
                                    {label} ↗
                                </a>
                            ))}
                    </p>
                    <div className="prose-writeup mt-10">
                        <Body />
                    </div>
                </article>
            </div>
            <Nav />
            <Corners />
        </main>
    );
}
