// What the homepage intros are built from: easing, measuring the two designs (the crimson
// landing with the name in Italiana capitals, and the headline as the page really lays it out),
// text sprites that can cross-fade between the two typefaces, and the loop that plays a timeline.
//
// A scene is drawn twice, once per "skin": the same sprites in the landing's colours on crimson,
// and in the page's colours on its own ground. The crimson skin sits on top and is clipped, so
// wherever its edge crosses a word the word changes colour along that edge.

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const linear = (t: number) => t;
export const io3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const io5 = (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2);
export const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
export const in3 = (t: number) => t * t * t;
export const outBack = (t: number) => {
    const c = 1.70158;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
/** How far t is through [a, b], 0 before and 1 after, eased. */
export const seg = (t: number, a: number, b: number, ease = linear) =>
    ease(clamp01((t - a) / (b - a)));
export const rad = (deg: number) => (deg * Math.PI) / 180;
/** An angle folded into (-180, 180]. */
export const wrap = (deg: number) => {
    const d = ((deg % 360) + 360) % 360;
    return d > 180 ? d - 360 : d;
};

export const NAME_REST = "lara Martin.";
export const ADJECTIVES = ["programmer", "hacker", "photographer", "student"];

// The headline's fan, as the page has it right now. Closed (the usual case with a mouse), the
// intro deals out the default hand and folds it itself; open (touch screens open it on load), the
// intro lands on exactly the cards that are showing.
export type Fan = {
    open: boolean;
    deg: number; // between neighbouring cards
    pivotEm: number; // how far left of the line the cards turn about
    slots: number[]; // per word (the name, then ADJECTIVES): cards round from the name, + is below
};

const DEFAULT_FAN: Fan = { open: false, deg: 6, pivotEm: 10, slots: [0, 1, 2, -2, -1] };

function readFan(box: HTMLElement): Fan {
    const cards = [...box.querySelectorAll<HTMLElement>("ul > li")];
    if (cards.length !== DEFAULT_FAN.slots.length) return DEFAULT_FAN;
    const degs = cards.map((li) =>
        parseFloat(/rotate\(([-\d.]+)deg\)/.exec(li.style.transform)?.[1] ?? "0"),
    );
    const turned = degs.map(Math.abs).filter((d) => d > 0.5);
    if (turned.length < degs.length - 1) return DEFAULT_FAN;
    const deg = Math.min(...turned);
    const pivotEm = Math.abs(parseFloat(cards[0].style.transformOrigin)) || DEFAULT_FAN.pivotEm;
    return { open: true, deg, pivotEm, slots: degs.map((d) => Math.round(d / deg)) };
}

export type Metrics = {
    W: number;
    H: number;
    ital: string;
    geo: string;
    /** Width of `text` in em. */
    em: (text: string, family: string) => number;
    /** The ink of `text` around its origin on the baseline, in em: left, right, above, below. */
    ink: (text: string, family: string) => { l: number; r: number; a: number; d: number };
    /** Baseline below the top of a line-height: 1 box, in em. */
    bI: number;
    bG: number;
    /** Italiana's capital height, in em. */
    capI: number;
    /** The gap that stands in for the space after the headline's "a", in em. */
    aGap: number;
    /** The headline where the page puts it: its left edge, the line's top, middle and baseline. */
    T: { x: number; y: number; fs: number; midY: number; baseY: number; box: HTMLElement };
    /** The landing's name along the bottom: "ALARA" at F, "MARTIN" at 0.5625 F, one baseline. */
    old: { F: number; baseY: number; alaraX: number; martinX: number; martinF: number };
    fan: Fan;
};

function measure(root: HTMLElement): Metrics | null {
    // The headline's line and the box to hide while the intro draws it: marked on pages that
    // lay the name out their own way, the homepage's <h1> and its wrapper otherwise.
    const h1 =
        document.querySelector<HTMLElement>("[data-intro-line]") ??
        document.querySelector<HTMLElement>("main h1");
    const box = document.querySelector<HTMLElement>("[data-intro-box]") ?? h1?.parentElement;
    const name = root.querySelector<HTMLElement>(".intro-ph-name");
    if (!h1 || !box || !name) return null;

    const ital = getComputedStyle(root).getPropertyValue("--ital").trim();
    const geo = getComputedStyle(document.body).fontFamily;
    const pen = document.createElement("canvas").getContext("2d")!;
    const tm = (text: string, family: string) => {
        pen.font = `400 100px ${family}`;
        return pen.measureText(text);
    };
    const em = (text: string, family: string) => tm(text, family).width / 100;
    const baseline = (family: string) => {
        const m = tm("x", family);
        const a = m.fontBoundingBoxAscent / 100;
        const d = m.fontBoundingBoxDescent / 100;
        return (1 - (a + d)) / 2 + a;
    };
    const bI = baseline(ital);
    const bG = baseline(geo);

    const r = h1.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(box).fontSize);
    const [alara, martin] = [...name.children] as HTMLElement[];
    const F = parseFloat(getComputedStyle(alara).fontSize);
    const ra = alara.getBoundingClientRect();

    return {
        W: window.innerWidth,
        H: window.innerHeight,
        ital,
        geo,
        em,
        ink: (text, family) => {
            const b = tm(text, family);
            return {
                l: b.actualBoundingBoxLeft / 100,
                r: b.actualBoundingBoxRight / 100,
                a: b.actualBoundingBoxAscent / 100,
                d: b.actualBoundingBoxDescent / 100,
            };
        },
        bI,
        bG,
        capI: tm("A", ital).actualBoundingBoxAscent / 100,
        aGap: parseFloat(getComputedStyle(root).getPropertyValue("--a-gap")) || 0.24,
        T: {
            x: r.left,
            y: r.top,
            fs,
            midY: r.top + 0.575 * fs,
            baseY: r.top + 0.075 * fs + bG * fs,
            box,
        },
        old: {
            F,
            baseY: ra.top + bI * F,
            alaraX: ra.left,
            martinX: martin.getBoundingClientRect().left,
            martinF: parseFloat(getComputedStyle(martin).fontSize),
        },
        fan: readFan(box),
    };
}

export type SpriteState = {
    /** The point the sprite hangs from, and its turn about that point. */
    x: number;
    y: number;
    rot?: number;
    /** Where the text's baseline starts, from that point, in the turned frame. */
    ox?: number;
    oy?: number;
    fs: number;
    /** 0 = Italiana, 1 = Georgia. */
    mix?: number;
    /** 0 = full ink, 1 = the skin's quiet colour. */
    soft?: number;
    op?: number;
};

export class Sprite {
    private els: HTMLElement[] = [];
    private gi: HTMLElement[] = [];
    private gg: HTMLElement[] = [];

    constructor(skins: HTMLElement[], m: Metrics, ital: string | null, geo: string | null) {
        for (const skin of skins) {
            const el = document.createElement("div");
            el.className = "intro-sprite";
            if (ital !== null) {
                const g = document.createElement("span");
                g.className = "intro-gi";
                g.textContent = ital;
                g.style.top = `${-m.bI}em`;
                el.append(g);
                this.gi.push(g);
            }
            if (geo !== null) {
                const g = document.createElement("span");
                g.className = "intro-gg";
                g.textContent = geo;
                g.style.top = `${-m.bG}em`;
                el.append(g);
                this.gg.push(g);
            }
            skin.append(el);
            this.els.push(el);
        }
    }

    set({ x, y, rot = 0, ox = 0, oy = 0, fs, mix = 0, soft = 0, op = 1 }: SpriteState) {
        const transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px)`;
        const color =
            soft <= 0.001
                ? "var(--i-ink)"
                : `color-mix(in srgb, var(--i-soft) ${(soft * 100).toFixed(1)}%, var(--i-ink))`;
        const both = this.gi.length > 0 && this.gg.length > 0;
        this.els.forEach((el, k) => {
            el.style.transform = transform;
            el.style.fontSize = `${fs.toFixed(2)}px`;
            el.style.opacity = `${op}`;
            el.style.color = color;
            if (both) {
                this.gi[k].style.opacity = `${1 - mix}`;
                this.gg[k].style.opacity = `${mix}`;
            }
        });
    }
}

export type Scene = {
    root: HTMLElement;
    m: Metrics;
    /** The page-coloured skin, and the crimson one above it. */
    neu: HTMLElement;
    old: HTMLElement;
    sprite: (ital: string | null, geo: string | null) => Sprite;
    /** Clips the crimson skin to a disc. */
    disc: (x: number, y: number, r: number) => void;
    /** Clips the crimson skin to any clip-path. */
    oldClip: (clip: string) => void;
    /** How solid the page-coloured ground is: 1 hides the real page, 0 shows it. */
    groundAlpha: (a: number) => void;
    /** Far enough to cover the whole screen from (x, y). */
    cover: (x: number, y: number) => number;
};

export type Built = {
    duration: number;
    frame: (t: number) => void;
    cleanup?: () => void;
};

function makeScene(root: HTMLElement, stage: HTMLElement, m: Metrics): Scene {
    const layer = (cls: string, parent: HTMLElement = stage) => {
        const el = document.createElement("div");
        el.className = cls;
        parent.append(el);
        return el;
    };
    const ground = layer("intro-ground");
    const neu = layer("intro-skin intro-skin-new");
    const old = layer("intro-skin intro-skin-old");
    return {
        root,
        m,
        neu,
        old,
        sprite: (ital, geo) => new Sprite([neu, old], m, ital, geo),
        disc: (x, y, r) => {
            old.style.clipPath = `circle(${Math.max(0, r).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
        },
        oldClip: (clip) => {
            old.style.clipPath = clip;
        },
        groundAlpha: (a) => {
            ground.style.opacity = `${clamp01(a)}`;
        },
        cover: (x, y) => Math.hypot(Math.max(x, m.W - x), Math.max(y, m.H - y)) + 4,
    };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Plays an intro over the page: waits for the typefaces, measures, builds the scene and runs its
 * timeline, then hands over to the real headline underneath. Any click or key skips it.
 * Returns the cleanup.
 *
 * `?t=<ms>` in the address holds the intro at that moment, for looking at a single frame.
 */
export function mountIntro(
    root: HTMLElement,
    stage: HTMLElement,
    build: (scene: Scene) => Built,
) {
    const placeholder = root.querySelector<HTMLElement>(".intro-ph");
    const realBox = () =>
        document.querySelector<HTMLElement>("[data-intro-box]") ??
        document.querySelector<HTMLElement>("main h1")?.parentElement ??
        null;
    const frozen = new URLSearchParams(window.location.search).get("t");
    let dead = false;
    let run = 0; // bumps on every start, so a stale start gives up
    let raf = 0;
    let built: Built | null = null;
    let playing = false;
    const off: (() => void)[] = [];

    const stop = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        off.splice(0).forEach((fn) => fn());
    };

    // The page's headline holds its word while this says an intro is playing.
    const mark = (on: boolean) => {
        if (on) document.documentElement.dataset.intro = "playing";
        else delete document.documentElement.dataset.intro;
        window.dispatchEvent(new Event("intro-change"));
    };

    const finish = () => {
        if (!playing) return;
        playing = false;
        mark(false);
        stop();
        built?.cleanup?.();
        built = null;
        const box = realBox();
        if (box) box.style.opacity = "";
        root.style.transition = "opacity 0.2s ease-out";
        root.style.opacity = "0";
        root.style.pointerEvents = "none";
        const mine = run;
        setTimeout(() => {
            if (mine === run && !dead) root.style.display = "none";
        }, 220);
    };

    const listen = <K extends keyof WindowEventMap>(
        type: K,
        fn: (e: WindowEventMap[K]) => void,
        options?: AddEventListenerOptions,
    ) => {
        window.addEventListener(type, fn, options);
        off.push(() => window.removeEventListener(type, fn, options));
    };

    const start = async () => {
        const mine = ++run;
        stop();
        built?.cleanup?.();
        built = null;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            root.style.display = "none";
            return;
        }
        playing = true;
        mark(true);
        stage.replaceChildren();
        root.style.transition = "";
        root.style.display = "";
        root.style.opacity = "1";
        root.style.pointerEvents = "";
        if (placeholder) placeholder.style.visibility = "";
        const box = realBox();
        if (box) box.style.opacity = "0";

        const ital = getComputedStyle(root).getPropertyValue("--ital").trim();
        await Promise.all([document.fonts.load(`400 64px ${ital}`), document.fonts.ready]);
        // Touch screens open the headline's fan once the page has measured it; wait for it to land.
        if (window.matchMedia("(hover: none)").matches) await sleep(800);
        if (dead || mine !== run) return;

        const m = measure(root);
        if (!m) {
            finish();
            return;
        }
        // If anything in the intro throws, the page shows as it is instead of staying covered.
        let duration = 0;
        let frame: Built["frame"] = () => {};
        try {
            built = build(makeScene(root, stage, m));
            duration = built.duration;
            const draw = built.frame;
            frame = (t) => {
                try {
                    draw(t);
                } catch (e) {
                    console.error(e);
                    finish();
                }
            };
            draw(0);
        } catch (e) {
            console.error(e);
            finish();
            return;
        }
        if (placeholder) placeholder.style.visibility = "hidden";

        if (frozen !== null) {
            frame(Number(frozen));
            return;
        }

        listen("resize", finish);
        listen("intro-skip" as keyof WindowEventMap, finish);

        const t0 = performance.now();
        const tick = (now: number) => {
            const t = now - t0;
            if (t >= duration) {
                frame(duration);
                finish();
                return;
            }
            frame(t);
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        listen("pointerdown", finish);
        listen("keydown", finish);
    };

    const replay = () => void start();
    window.addEventListener("intro-replay", replay);
    void start();

    return () => {
        dead = true;
        mark(false);
        stop();
        built?.cleanup?.();
        window.removeEventListener("intro-replay", replay);
        const box = realBox();
        if (box) box.style.opacity = "";
    };
}

/** A point `r` out from (px, py) along `deg`, then `perp` across (down, before the turn). */
export function onSpoke(px: number, py: number, deg: number, r: number, perp = 0) {
    const a = rad(deg);
    return {
        x: px + r * Math.cos(a) - perp * Math.sin(a),
        y: py + r * Math.sin(a) + perp * Math.cos(a),
    };
}

/**
 * The name one letter at a time: where each capital sits in the landing, and where its letter
 * sits in the headline. The headline's full stop has no capital to come from, so it isn't here.
 */
export function nameLetters(s: Scene) {
    const { m } = s;
    const { old, T, em, ital, geo } = m;
    const wA = em("A", geo);
    const caps = ["ALARA", "MARTIN"];
    const letters: {
        sprite: Sprite;
        from: { x: number; fs: number; soft: number };
        to: { x: number };
    }[] = [];
    let k = 0; // position in "Alara Martin", spaces not counted
    caps.forEach((word, w) => {
        [...word].forEach((cap, j) => {
            const fs = w === 0 ? old.F : old.martinF;
            const x0 = (w === 0 ? old.alaraX : old.martinX) + em(word.slice(0, j), ital) * fs;
            // NAME_REST is "lara Martin.": index k - 1 before the space, k after it
            const at = k === 0 ? -1 : k <= 4 ? k - 1 : k;
            const glyph = at < 0 ? "A" : NAME_REST[at];
            const x1 = T.x + (at < 0 ? 0 : wA + em(NAME_REST.slice(0, at), geo)) * T.fs;
            letters.push({
                sprite: s.sprite(cap, glyph),
                from: { x: x0, fs, soft: w },
                to: { x: x1 },
            });
            k++;
        });
    });
    return letters;
}

/** The headline's full stop: a sprite for it, and the centre and radius of its dot. */
export function fullStop(s: Scene) {
    const { m } = s;
    const { T, em, ink, geo } = m;
    const x = T.x + (em("A", geo) + em(NAME_REST.slice(0, -1), geo)) * T.fs;
    const b = ink(".", geo);
    return {
        sprite: s.sprite(null, "."),
        x,
        cx: x + ((b.r - b.l) / 2) * T.fs,
        cy: T.baseY + ((b.d - b.a) / 2) * T.fs,
        r: ((b.a + b.d) / 2) * T.fs,
    };
}

/** The dotted line under the name, drawn in from one end. `shown` is 0..1. */
export function underline(s: Scene) {
    const { m } = s;
    const el = document.createElement("div");
    el.className = "dotted";
    Object.assign(el.style, {
        position: "absolute",
        left: `${m.T.x}px`,
        top: `${m.T.y}px`,
        height: "1.15em",
        fontSize: `${m.T.fs}px`,
        width: `${m.em("A", m.geo) + m.em(NAME_REST, m.geo)}em`,
    });
    s.neu.append(el);
    return (shown: number, from: "left" | "right" = "right") => {
        const hide = `${((1 - clamp01(shown)) * 100).toFixed(2)}%`;
        el.style.clipPath = from === "right" ? `inset(0 0 0 ${hide})` : `inset(0 ${hide} 0 0)`;
    };
}
