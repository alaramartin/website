"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
    descriptionParts,
    formatDate,
    linksOf,
    projectSlug,
    type Project,
} from "../data/projects";
import MediaStrip from "./MediaStrip";

// The stack preview and any highlight pill share the space to the right of the name: take
// items while the line stays within this many characters, at most three.
const PREVIEW_CHARS = 40;

function stackPreview(stack: string[], highlight?: string) {
    const budget = PREVIEW_CHARS - (highlight ? highlight.length + 4 : 0);
    const shown: string[] = [];
    for (const item of stack.slice(0, 3)) {
        if (highlight && [...shown, item].join(", ").length > budget) break;
        shown.push(item);
    }
    const more = shown.length < stack.length;
    return (shown.join(", ") + (more ? (shown.length ? ", …" : "…") : "")).toLowerCase();
}

export default function Row({ project: p }: { project: Project }) {
    const [open, setOpen] = useState(false);
    const panel = useId();
    const id = projectSlug(p.name);
    const row = useRef<HTMLLIElement>(null);

    // Linked to as /projects#<id>: open this row and bring it into view.
    useEffect(() => {
        const openIfLinked = () => {
            if (decodeURIComponent(window.location.hash.slice(1)) !== id) return;
            setOpen(true);
            row.current?.scrollIntoView({ block: "center" });
        };
        openIfLinked();
        window.addEventListener("hashchange", openIfLinked);
        return () => window.removeEventListener("hashchange", openIfLinked);
    }, [id]);

    return (
        <li ref={row} id={id} className="index-row" data-open={open}>
            <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls={panel}
                className="grid w-full cursor-pointer grid-cols-[4.75rem_1fr_auto] items-baseline gap-x-4 py-4 text-left sm:grid-cols-[5.5rem_1fr_auto_auto] sm:py-2.5"
            >
                <time
                    dateTime={p.date}
                    className="font-mono text-sm text-[var(--muted)] opacity-70"
                >
                    {formatDate(p.date)}
                </time>
                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-lg">
                    <span className="index-name">{p.name}</span>
                    {p.hackathon?.result && (
                        <span className="font-mono text-xs text-[rgb(var(--accent-rgb))]">
                            {p.hackathon.result}
                        </span>
                    )}
                    {p.highlight && (
                        <span className="highlight-pill font-mono sm:ml-1.5 text-xs">
                            {p.highlight}
                        </span>
                    )}
                </span>
                {/* the first few of the stack, on wider screens only */}
                <span className="index-stack hidden font-mono text-xs text-[var(--muted)] sm:block">
                    {stackPreview(p.stack, p.highlight)}
                </span>
                <span aria-hidden className="index-plus text-lg">
                    {open ? "\u2212" : "+"}
                </span>
            </button>

            {/* grid rows 0fr → 1fr animates to the content's real height */}
            <div id={panel} className="index-panel" inert={!open}>
                <div className="overflow-hidden">
                    <div className="pb-7 pl-[calc(4.75rem+1rem)] sm:pb-6 sm:pl-[calc(5.5rem+1rem)]">
                        <p className="flex flex-wrap gap-x-4 font-mono text-sm text-[var(--muted)]">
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
                        <p className="mt-3 max-w-md">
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
                        {p.writeup && (
                            <p className="mt-3">
                                <Link
                                    href={`/projects/${p.writeup}`}
                                    className="writeup-link"
                                >
                                    Read the writeup
                                    <span aria-hidden className="writeup-arrow">
                                        {"\u2192"}
                                    </span>
                                </Link>
                            </p>
                        )}
                        {p.hackathon && (
                            <p className="mt-2 font-mono text-sm text-[var(--muted)] opacity-80">
                                built at {p.hackathon.event.toLowerCase()}
                            </p>
                        )}
                        <p className="mt-3 font-mono text-sm text-[var(--muted)] opacity-80">
                            {p.stack.join(", ").toLowerCase()}
                        </p>
                    </div>
                </div>
            </div>
        </li>
    );
}
