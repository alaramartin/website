import type { Metadata } from "next";
import Corners from "../Corners";
import Nav from "../Nav";
import { PROJECTS } from "../data/projects";
import { getWriteups } from "../data/writeups";
import Row from "./Row";
import WriteupGrid from "./WriteupGrid";

export const metadata: Metadata = {
    title: "Projects",
    description: "Things I've built.",
    alternates: { canonical: "/projects" },
};

export default async function Projects() {
    const writeups = await getWriteups();
    return (
        <main className="relative h-dvh overflow-hidden">
            <h1 className="sr-only">Projects</h1>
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
