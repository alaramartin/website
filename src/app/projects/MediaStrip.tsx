"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CaretLeftIcon, CaretRightIcon, PlayIcon } from "@phosphor-icons/react";
import type { Media } from "../hacks/hacks";

type Rect = { top: number; left: number; width: number; height: number };

const THUMB_SIZES = "160px";
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const DURATION = 280;
// moving between items in the expanded view
const SLIDE = 380;

const rectOf = (el: Element): Rect => {
    const r = el.getBoundingClientRect();
    return { top: r.top, left: r.left, width: r.width, height: r.height };
};

const px = (r: Rect) => ({
    top: `${r.top}px`,
    left: `${r.left}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
});

// The biggest box with the media's own proportions that fits the middle of the screen.
function centered(aspect: number): Rect {
    const maxW = Math.min(window.innerWidth * 0.86, 1000);
    const maxH = window.innerHeight * 0.76;
    let width = maxW;
    let height = width / aspect;
    if (height > maxH) {
        height = maxH;
        width = height * aspect;
    }
    return {
        top: (window.innerHeight - height) / 2,
        left: (window.innerWidth - width) / 2,
        width,
        height,
    };
}

const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The media's real width / height, read off the thumbnail.
function aspectOf(thumb: HTMLElement): number {
    const img = thumb.querySelector("img");
    if (img?.naturalWidth) return img.naturalWidth / img.naturalHeight;
    const video = thumb.querySelector("video");
    if (video?.videoWidth) return video.videoWidth / video.videoHeight;
    return 16 / 10;
}

function Thumb({ m }: { m: Media }) {
    if (m.type === "image")
        return (
            <Image
                src={m.src}
                alt=""
                fill
                sizes={THUMB_SIZES}
                className="object-cover"
            />
        );
    return (
        <>
            {m.poster ? (
                <Image
                    src={m.poster}
                    alt=""
                    fill
                    sizes={THUMB_SIZES}
                    className="object-cover"
                />
            ) : (
                // no poster: the first frame stands in for one
                <video
                    src={`${m.src}#t=0.1`}
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 h-full w-full object-cover"
                />
            )}
            <span className="video-play media-play">
                <PlayIcon size={12} weight="fill" />
            </span>
        </>
    );
}

// One item in the expanded view, filling the box.
// `still` is for one sliding out: held on the frame it was showing at `at` seconds. Video
// controls stay hidden while a window moves (`moving`), since they redraw in pieces mid-slide.
function Pane({
    m,
    still,
    moving,
    at = 0,
}: {
    m: Media;
    still?: boolean;
    moving?: boolean;
    at?: number;
}) {
    if (m.type === "image")
        return (
            <>
                {/* the thumbnail's copy is already loaded, so it covers the gap */}
                <Image src={m.src} alt="" fill sizes={THUMB_SIZES} className="object-cover" />
                <Image
                    src={m.src}
                    alt={m.alt}
                    fill
                    sizes="(min-width: 1160px) 1000px, 86vw"
                    className="object-cover"
                />
            </>
        );
    return (
        <video
            src={still ? `${m.src}#t=${at}` : m.src}
            poster={m.poster}
            aria-label={m.alt}
            controls={!still && !moving}
            preload={still ? "auto" : undefined}
            playsInline
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 h-full w-full cursor-auto object-cover"
        />
    );
}

const playIn = (el: HTMLElement | null | undefined) => {
    const video = el?.querySelector("video");
    video?.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
    });
};

// The expanded copy: grows out of the thumbnail into the middle of the screen over a dimmed page,
// and shrinks back into it when you click anywhere else or press Escape. With more than one item,
// arrows at the screen's edges (and the arrow keys) slide the window off the screen and the next
// or previous item's window in from the other side.
function Expanded({
    media,
    i,
    thumbFor,
    onStep,
    onClosed,
}: {
    media: Media[];
    i: number;
    thumbFor: (i: number) => HTMLElement;
    onStep: (i: number) => void;
    onClosed: () => void;
}) {
    const box = useRef<HTMLDivElement>(null);
    const dim = useRef<HTMLDivElement>(null);
    const leaving = useRef<HTMLDivElement>(null);
    const [target, setTarget] = useState(() => centered(aspectOf(thumbFor(i))));
    // the item sliding out, and which way everything is moving
    const [out, setOut] = useState<{
        i: number;
        dir: 1 | -1;
        at: number;
        rect: Rect;
    } | null>(null);
    const closing = useRef(false);
    const m = media[i];

    useEffect(() => {
        if (!reducedMotion()) {
            box.current?.animate([px(rectOf(thumbFor(i))), px(target)], {
                duration: DURATION,
                easing: EASE,
            });
            dim.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: DURATION,
                easing: "ease-out",
            });
        }
        box.current?.focus();
        // runs once, when the view opens
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const go = (dir: 1 | -1) => {
        const next = i + dir;
        if (closing.current || next < 0 || next >= media.length) return;
        const video = box.current?.querySelector("video");
        video?.pause();
        setTarget(centered(aspectOf(thumbFor(next))));
        onStep(next);
        // keep the strip's matching thumbnail in view, for the shrink back on close
        thumbFor(next).scrollIntoView({ block: "nearest", inline: "nearest" });
        if (reducedMotion()) return;
        setOut({ i, dir, at: video?.currentTime ?? 0, rect: target });
    };

    useEffect(() => playIn(box.current), [i]);

    // the old window slides off one side of the screen as the new one comes in from the other
    useEffect(() => {
        if (!out) return;
        const opts = { duration: SLIDE, easing: EASE };
        // far enough that a window centred on the screen ends up just past its edge
        const offscreen = (r: Rect) => (window.innerWidth + r.width) / 2 + 24;
        box.current?.animate(
            [
                { transform: `translateX(${out.dir * offscreen(target)}px)` },
                { transform: "translateX(0)" },
            ],
            opts,
        );
        leaving.current
            ?.animate(
                [
                    { transform: "translateX(0)" },
                    { transform: `translateX(${-out.dir * offscreen(out.rect)}px)` },
                ],
                { ...opts, fill: "forwards" },
            )
            .finished.then(() => setOut(null), () => {});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [out]);

    const close = () => {
        if (closing.current) return;
        closing.current = true;
        box.current?.querySelector("video")?.pause();
        if (reducedMotion()) return onClosed();
        const opts = { duration: DURATION - 40, easing: EASE, fill: "forwards" as const };
        dim.current?.animate([{ opacity: 1 }, { opacity: 0 }], opts);
        box.current
            ?.animate([px(target), px(rectOf(thumbFor(i)))], opts)
            .finished.then(onClosed, onClosed);
    };

    // a sideways swipe moves to the next or previous item, except on a video's controls bar,
    // where a sideways drag scrubs
    const swipe = useRef<{ x: number; y: number } | null>(null);
    const onTouchStart = (e: React.TouchEvent) => {
        const t = e.touches[0];
        const video = (e.target as Element).closest("video");
        const onControls = video && t.clientY > video.getBoundingClientRect().bottom - 64;
        swipe.current = e.touches.length === 1 && !onControls ? { x: t.clientX, y: t.clientY } : null;
    };
    const onTouchEnd = (e: React.TouchEvent) => {
        const start = swipe.current;
        swipe.current = null;
        if (!start) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(t.clientY - start.y))
            go(dx < 0 ? 1 : -1);
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close();
            else if (e.key === "ArrowRight") go(1);
            else if (e.key === "ArrowLeft") go(-1);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    });

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={m.alt}
            className="fixed inset-0 z-50 cursor-zoom-out"
            onClick={close}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
        >
            <div ref={dim} className="media-dim absolute inset-0" />
            {out && (
                <div
                    ref={leaving}
                    key={`out-${out.i}`}
                    aria-hidden
                    style={px(out.rect)}
                    className="fixed overflow-hidden rounded-lg bg-[var(--whale-paper)]"
                >
                    <Pane m={media[out.i]} still at={out.at} />
                </div>
            )}
            <div
                ref={box}
                key={i}
                tabIndex={-1}
                style={px(target)}
                className="fixed overflow-hidden rounded-lg bg-[var(--whale-paper)] outline-none"
            >
                <Pane m={m} moving={!!out} />
            </div>
            {i > 0 && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        go(-1);
                    }}
                    aria-label="Previous"
                    className="media-arrow media-arrow-edge left-3 sm:left-6"
                >
                    <CaretLeftIcon size={16} weight="bold" />
                </button>
            )}
            {i < media.length - 1 && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        go(1);
                    }}
                    aria-label="Next"
                    className="media-arrow media-arrow-edge right-3 sm:right-6"
                >
                    <CaretRightIcon size={16} weight="bold" />
                </button>
            )}
        </div>,
        document.body,
    );
}

// One row of small thumbnails, three in view; more scroll sideways, with an arrow on whichever
// side has more. Click one to see it big.
export default function MediaStrip({ media }: { media: Media[] }) {
    const [open, setOpen] = useState<number | null>(null);
    const track = useRef<HTMLUListElement>(null);
    const [more, setMore] = useState({ left: false, right: false });

    const update = () => {
        const el = track.current;
        if (!el) return;
        setMore({
            left: el.scrollLeft > 1,
            right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
        });
    };

    useEffect(() => {
        update();
        const el = track.current;
        if (!el) return;
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const thumbFor = (i: number) =>
        track.current!.children[i].querySelector("button") as HTMLElement;

    // one thumbnail (plus the gap) at a time
    const step = (dir: 1 | -1) => {
        const el = track.current;
        const first = el?.firstElementChild as HTMLElement | null;
        if (!el || !first) return;
        const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
        el.scrollBy({
            left: dir * (first.offsetWidth + gap),
            behavior: reducedMotion() ? "auto" : "smooth",
        });
    };

    return (
        <>
            <div className="relative mt-3 max-w-md">
                <ul
                    ref={track}
                    onScroll={update}
                    className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto"
                >
                    {media.map((m, i) => (
                        <li
                            key={m.src + i}
                            className="w-[calc((100%-1rem)/3)] shrink-0 snap-start"
                        >
                            <button
                                onClick={() => setOpen(i)}
                                aria-label={`${m.type === "video" ? "Play" : "Expand"}: ${m.alt}`}
                                style={{ visibility: open === i ? "hidden" : undefined }}
                                className="media-thumb video-thumb relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-lg bg-[var(--whale-paper)]"
                            >
                                <Thumb m={m} />
                            </button>
                        </li>
                    ))}
                </ul>
                {more.left && (
                    <button
                        onClick={() => step(-1)}
                        aria-label="Previous"
                        className="media-arrow left-1.5"
                    >
                        <CaretLeftIcon size={14} weight="bold" />
                    </button>
                )}
                {more.right && (
                    <button
                        onClick={() => step(1)}
                        aria-label="Next"
                        className="media-arrow right-1.5"
                    >
                        <CaretRightIcon size={14} weight="bold" />
                    </button>
                )}
            </div>
            {open !== null && (
                <Expanded
                    media={media}
                    i={open}
                    thumbFor={thumbFor}
                    onStep={setOpen}
                    onClosed={() => {
                        thumbFor(open).focus({ preventScroll: true });
                        setOpen(null);
                    }}
                />
            )}
        </>
    );
}
