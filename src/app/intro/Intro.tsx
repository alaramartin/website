"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { italiana } from "./fonts";
import { buildFullStop } from "./fullstop";
import { mountIntro } from "./kit";
import { buildRing } from "./ring";
import "./intro.css";

export type IntroKind = "fullstop" | "ring";

// The crimson landing over the homepage, and the animation that turns it into the page. It is
// drawn by the server as a still, so the page under it never shows first.
export default function Intro({ kind }: { kind: IntroKind }) {
    const root = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!root.current || !stage.current) return;
        const build = { fullstop: buildFullStop, ring: buildRing }[kind];
        return mountIntro(root.current, stage.current, build);
    }, [kind]);

    return (
        <div
            ref={root}
            aria-hidden
            className="intro-root"
            style={{ "--ital": italiana.style.fontFamily } as CSSProperties}
        >
            <noscript>
                <style>{`.intro-root{display:none}`}</style>
            </noscript>
            <div className="intro-ph">
                <div className="intro-ph-name">
                    <span>ALARA</span>
                    <span>MARTIN</span>
                </div>
            </div>
            <div ref={stage} className="intro-stage" />
        </div>
    );
}
