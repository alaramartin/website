"use client";

import { useEffect, useRef, useState } from "react";
import { external } from "./data/contacts";
import { EXPERIENCE } from "./data/experience";

// In the nav's lowercase mono: an "experience" label with the list under it, along the bottom
// between the corners on wide screens and above the icons on narrower ones. At rest only the label
// shows and the list waits below the edge; hovering (or tapping on touch screens) slides the whole
// block up to show it. It is placed absolutely, so nothing else on the page moves.
// Matches the slide's transition in globals.css.
const SLIDE_MS = 350;

export default function Affiliations() {
    const [open, setOpen] = useState(false);
    // Opening on hover slides the list up under a still cursor; its links stay off until the
    // mouse moves after the slide, so nothing lights up or gets clicked on its own.
    const [settling, setSettling] = useState(false);
    const openedAt = useRef(0);
    const lastPoint = useRef({ x: 0, y: 0 });
    // The pointer that pressed last. A click's own pointerType can't be trusted: iOS Safari
    // reports a tap's click as "mouse", while its pointerdown says "touch".
    const pressedWith = useRef("");
    const root = useRef<HTMLDivElement>(null);

    // A tap anywhere else, or Escape, closes it.
    useEffect(() => {
        if (!open) return;
        const onDown = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        // The clip's bottom edge is the line the block slides out from behind: the bottom of the
        // screen on wide screens, and the top of the icon row on narrower ones.
        <div
            ref={root}
            className="affil-strip pointer-events-none absolute bottom-[2.625rem] left-4 overflow-hidden font-mono text-[0.8rem] leading-[1.25] lowercase text-[var(--muted)] opacity-80 [--pad:0.375rem] [--gap:0.375rem] xl:bottom-0 xl:left-1/2 xl:-translate-x-1/2 xl:text-[0.85rem] xl:opacity-70 xl:[--pad:1rem] xl:[--gap:1rem]"
        >
            <div
                data-whale-avoid
                data-open={open || undefined}
                data-settling={settling || undefined}
                onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    openedAt.current = e.timeStamp;
                    lastPoint.current = { x: e.clientX, y: e.clientY };
                    setSettling(true);
                    setOpen(true);
                }}
                onPointerMove={(e) => {
                    if (!settling) return;
                    const moved =
                        e.clientX !== lastPoint.current.x || e.clientY !== lastPoint.current.y;
                    lastPoint.current = { x: e.clientX, y: e.clientY };
                    if (moved && e.timeStamp - openedAt.current > SLIDE_MS) setSettling(false);
                }}
                onPointerLeave={(e) => {
                    if (e.pointerType !== "mouse") return;
                    setSettling(false);
                    setOpen(false);
                }}
                onPointerDown={(e) => {
                    pressedWith.current = e.pointerType;
                }}
                onClick={(e) => {
                    // On touch, tapping the open list anywhere but a link closes it again.
                    if (open && !(e.target as Element).closest("a, button")) setOpen(false);
                }}
                className="affil-slide flex flex-col items-start pb-[var(--pad)] xl:items-center"
            >
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls="experience-list"
                    onClick={() => {
                        // A mouse opens it by hovering; clicks only toggle for touch and keyboard
                        // (a key press has no pointerdown, so it leaves pressedWith empty).
                        const byMouse = pressedWith.current === "mouse";
                        pressedWith.current = "";
                        if (!byMouse) setOpen((o) => !o);
                    }}
                    className="affil-label flex cursor-default items-center gap-1 whitespace-nowrap lowercase"
                >
                    experience
                    {/* Points up, the way the block opens, and turns down once it's open. */}
                    <svg
                        aria-hidden
                        viewBox="0 0 10 6"
                        className="affil-caret h-[0.4em] w-[0.7em]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M1 1l4 4 4-4" />
                    </svg>
                </button>
                <ul
                    id="experience-list"
                    inert={!open}
                    className="mt-[var(--gap)] flex flex-col xl:flex-row xl:gap-7 xl:whitespace-nowrap"
                >
                    {EXPERIENCE.map(({ role, orgs }) => (
                        <li key={role} className="whitespace-nowrap">
                            {role} @{" "}
                            {orgs.map((org, i) => (
                                <span key={org.name}>
                                    {i > 0 && ", "}
                                    <a href={org.href} className="link" {...external(org.href)}>
                                        {org.name}
                                    </a>
                                </span>
                            ))}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
