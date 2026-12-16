"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
    EXTRA_GROUPS,
    descriptionParts,
    linksOf,
    projectSlug,
    type Project,
} from "../data/projects";
import MediaStrip from "./MediaStrip";

// The smaller projects, folded under an "extras" label in the homepage's "experience" style.
// The caret points right while closed and turns down when open. Inside, each group's name sits
// in the column the main list uses for dates, beside smaller rows that open in place.

// Runs `open` when the page's hash names one of `ids`, now and on every hash change.
function useOpenOnHash(ids: string[], open: (id: string) => void) {
    const key = ids.join(" ");
    const onMatch = useRef(open);
    useEffect(() => {
        onMatch.current = open;
    });
    useEffect(() => {
        const check = () => {
            const id = decodeURIComponent(window.location.hash.slice(1));
            if (key.split(" ").includes(id)) onMatch.current(id);
        };
        check();
        window.addEventListener("hashchange", check);
        return () => window.removeEventListener("hashchange", check);
    }, [key]);
}

function SmallRow({ p }: { p: Project }) {
    const [open, setOpen] = useState(false);
    const panel = useId();
    const id = projectSlug(p.name);
    useOpenOnHash([id], () => setOpen(true));

    return (
        <div id={id} className="extra-row" data-open={open}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls={panel}
                className="flex w-full cursor-pointer items-baseline gap-3 py-1.5 text-left"
            >
                <span className="index-name text-base">{p.name}</span>
                <span className="index-stack hidden truncate font-mono text-xs text-[var(--muted)] sm:block">
                    {p.stack.slice(0, 3).join(", ").toLowerCase()}
                </span>
                <span aria-hidden className="index-plus ml-auto text-base">
                    {open ? "−" : "+"}
                </span>
            </button>
            <div id={panel} className="index-panel" inert={!open}>
                <div className="overflow-hidden">
                    <div className="pb-4">
                        <p className="flex flex-wrap gap-x-3 font-mono text-xs text-[var(--muted)]">
                            {linksOf(p).map(({ label, href }) => (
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
                        {p.media?.length ? <MediaStrip media={p.media} /> : null}
                        <p className="mt-2 max-w-md text-[0.95rem]">
                            {descriptionParts(p.description).map((part, i) =>
                                typeof part === "string" ? (
                                    part
                                ) : (
                                    <a
                                        key={i}
                                        href={part.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link"
                                    >
                                        {part.label}
                                    </a>
                                ),
                            )}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Extras({ projects }: { projects: Project[] }) {
    const [open, setOpen] = useState(false);
    const list = useId();
    const groups = EXTRA_GROUPS.map((group) => ({
        group,
        items: projects.filter((p) => p.extra === group),
    })).filter((g) => g.items.length);

    // A link to /projects#<id> for one of these opens the list first, then brings the row into view.
    useOpenOnHash(
        projects.map((p) => projectSlug(p.name)),
        (id) => {
            setOpen(true);
            requestAnimationFrame(() =>
                document.getElementById(id)?.scrollIntoView({ block: "center" }),
            );
        },
    );

    if (!groups.length) return null;
    return (
        <section className="mt-12" data-open={open || undefined}>
            <button
                type="button"
                aria-expanded={open}
                aria-controls={list}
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
            <div id={list} hidden={!open} className="mt-5 flex flex-col gap-5">
                {groups.map(({ group, items }) => (
                    <div
                        key={group}
                        className="grid grid-cols-[4.75rem_1fr] gap-x-4 sm:grid-cols-[5.5rem_1fr]"
                    >
                        <h2 className="pt-[0.55rem] font-mono text-xs leading-snug text-[var(--muted)] opacity-70">
                            {group}
                        </h2>
                        <div>
                            {items.map((p) => (
                                <SmallRow key={p.name} p={p} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
