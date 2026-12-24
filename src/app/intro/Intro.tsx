"use client";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { italiana } from "./fonts";
import { buildFullStop } from "./fullstop";
import { mountIntro } from "./kit";
import "./intro.css";

// The intro plays when the site is loaded, and not again on coming back to the homepage from
// another page.
let played = false;

// The crimson landing over the homepage, and the animation that turns it into the page. It is
// drawn by the server as a still, so the page under it never shows first.
export default function Intro() {
    const root = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const [skip] = useState(() => played);

    useLayoutEffect(() => {
        if (skip && root.current) root.current.style.display = "none";
    }, [skip]);

    useEffect(() => {
        if (skip || !root.current || !stage.current) return;
        played = true;
        return mountIntro(root.current, stage.current, buildFullStop);
    }, [skip]);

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
