"use client";
import { useEffect, useState } from "react";
import { projectSlug, type Project } from "../data/projects";
import Row from "./Row";

// The smaller projects, folded under an "extras" label in the same lowercase mono as the
// homepage's "experience" label. The caret points right while closed and turns down when open.
export default function Extras({ projects }: { projects: Project[] }) {
    const [open, setOpen] = useState(false);

    // A link to /projects#<id> for one of these opens the list first, so the row can show.
    useEffect(() => {
        const slugs = projects.map((p) => projectSlug(p.name));
        const openIfLinked = () => {
            const id = decodeURIComponent(window.location.hash.slice(1));
            if (!slugs.includes(id)) return;
            setOpen(true);
            requestAnimationFrame(() =>
                document.getElementById(id)?.scrollIntoView({ block: "center" }),
            );
        };
        openIfLinked();
        window.addEventListener("hashchange", openIfLinked);
        return () => window.removeEventListener("hashchange", openIfLinked);
    }, [projects]);

    if (!projects.length) return null;
    return (
        <section className="mt-12" data-open={open || undefined}>
            <button
                type="button"
                aria-expanded={open}
                aria-controls="extras-list"
                onClick={() => setOpen((o) => !o)}
                className="extras-label flex cursor-pointer items-center gap-1 font-mono text-[0.85rem] leading-[1.25] lowercase text-[var(--muted)] opacity-70 transition-opacity hover:opacity-100"
            >
                extras
                <svg
                    aria-hidden
                    viewBox="0 0 10 6"
                    className="extras-caret h-[0.4em] w-[0.7em]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M1 1l4 4 4-4" />
                </svg>
            </button>
            <ul id="extras-list" hidden={!open} className="mt-4">
                {projects.map((p) => (
                    <Row key={p.name} project={p} />
                ))}
            </ul>
        </section>
    );
}
