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

// The expanded copy: grows out of the thumbnail into the middle of the screen over a dimmed page,
// and shrinks back into it when you click anywhere else or press Escape.
function Expanded({
    m,
    thumb,
    onClosed,
}: {
    m: Media;
    thumb: HTMLElement;
    onClosed: () => void;
}) {
    const box = useRef<HTMLDivElement>(null);
    const dim = useRef<HTMLDivElement>(null);
    const [target] = useState(() => centered(aspectOf(thumb)));
    const closing = useRef(false);

    useEffect(() => {
        const animate = !reducedMotion();
        if (animate) {
            box.current?.animate([px(rectOf(thumb)), px(target)], {
                duration: DURATION,
                easing: EASE,
            });
            dim.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: DURATION,
                easing: "ease-out",
            });
        }
        const video = box.current?.querySelector("video");
        video?.play().catch(() => {
            video.muted = true;
            video.play().catch(() => {});
        });
        box.current?.focus();
    }, [thumb, target]);

    const close = () => {
        if (closing.current) return;
        closing.current = true;
        box.current?.querySelector("video")?.pause();
        if (reducedMotion()) return onClosed();
        const opts = { duration: DURATION - 40, easing: EASE, fill: "forwards" as const };
        dim.current?.animate([{ opacity: 1 }, { opacity: 0 }], opts);
        box.current
            ?.animate([px(target), px(rectOf(thumb))], opts)
            .finished.then(onClosed, onClosed);
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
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
        >
            <div ref={dim} className="media-dim absolute inset-0" />
            <div
                ref={box}
                tabIndex={-1}
                style={px(target)}
                className="fixed overflow-hidden rounded-lg bg-[var(--whale-paper)] outline-none"
            >
                {m.type === "image" ? (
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
                ) : (
                    <video
                        src={m.src}
                        poster={m.poster}
                        aria-label={m.alt}
                        controls
                        playsInline
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 h-full w-full cursor-auto object-cover"
                    />
                )}
            </div>
        </div>,
        document.body,
    );
}

// One row of small thumbnails, three in view; more scroll sideways, with an arrow on whichever
// side has more. Click one to see it big.
export default function MediaStrip({ media }: { media: Media[] }) {
    const [open, setOpen] = useState<{ i: number; thumb: HTMLElement } | null>(
        null,
    );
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
                                onClick={(e) => setOpen({ i, thumb: e.currentTarget })}
                                aria-label={`${m.type === "video" ? "Play" : "Expand"}: ${m.alt}`}
                                style={{ visibility: open?.i === i ? "hidden" : undefined }}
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
            {open && (
                <Expanded
                    m={media[open.i]}
                    thumb={open.thumb}
                    onClosed={() => {
                        open.thumb.focus({ preventScroll: true });
                        setOpen(null);
                    }}
                />
            )}
        </>
    );
}
