// What's inside the name. The landing's capitals rise one after another into the name at the
// middle of the screen, set the way the page sets it. Four words then slide out from behind the
// name, two upwards and two downwards, and bend onto a ring round it: small and quiet, curved
// along the circle, joined up by a dotted line like the one under the headline's name. They are
// the words the headline's fan goes on to deal out of the name. The ring turns slowly the whole
// time it is out, and each word lights up in turn as if it were being read off. Then the words
// straighten and tuck back in behind the name; the name travels to its place in the headline,
// the crimson shrinks into the full stop after "Martin", and the dotted line under the name
// runs out of the stop.
import {
    fullStop,
    io3,
    lerp,
    nameLetters,
    rad,
    seg,
    underline,
    type Built,
    type Scene,
    type Sprite,
} from "./kit";

// Where each word's middle sits on the ring, in degrees clockwise from the top. The long words
// face each other across it.
const WORDS = [
    { word: "programmer", at: -45 },
    { word: "student", at: 45 },
    { word: "photographer", at: 135 },
    { word: "hacker", at: 225 },
];
const SIZE = 0.56; // the ring's type, in name sizes
const PAD = 0.75; // from the ends of the name to the ring, in name sizes
const TURN = 44; // degrees the ring turns while it is out, half before its drawn position
const DOT = 0.62; // the dots between the words, in ring-type sizes
const DOT_EVERY = 0.42; // their spacing along the ring, in ring-type ems
const DOT_GAP = 0.5; // clear space either side of a word, in ring-type ems

export function buildRing(s: Scene): Built {
    const { m } = s;
    const { T, old, em, ink, geo } = m;

    const capH = ink("A", geo).a;
    const xH = ink("x", geo).a;
    const nameE = em("Alara Martin", geo);
    const radE = nameE / 2 + PAD; // the ring's radius, in name sizes

    // The name and its ring at the headline's size where the ring fits the screen.
    const edge = 18;
    const fsW = Math.min(T.fs, (Math.min(m.W, m.H) - 2 * edge) / (2 * (radE + 1.2 * SIZE)));
    const W0 = { x: m.W / 2 - (nameE / 2) * fsW, y: m.H / 2 + (capH / 2) * fsW };

    const letters = nameLetters(s);
    const stop = fullStop(s);
    const line = underline(s);

    // One sprite per letter of the ring. Words on the top half run clockwise with their feet on
    // the ring; words on the bottom half run the other way with their heads on it, so every
    // word reads left to right.
    type Glyph = {
        sprite: Sprite;
        i: number; // which word
        deg: number; // where on the ring its left edge is
        tilt: number; // its turn there
        rE: number; // its baseline's radius, in name sizes
        home: number; // where it sits along the name's line while tucked behind it, in em
    };
    const glyphs: Glyph[] = [];
    const spans: [number, number][] = []; // the degrees each word covers, with its clear space
    WORDS.forEach(({ word, at }, i) => {
        const below = at > 90 && at < 270;
        const rE = radE + (below ? xH * SIZE : 0);
        const perEm = (SIZE / rE) * (180 / Math.PI); // degrees per em of ring type
        const dir = below ? -1 : 1;
        const start = at - (dir * em(word, geo) * perEm) / 2;
        // tucked in, a word lines up with the end of the name on its own side of the ring
        const left = Math.sin(rad(at)) < 0;
        const homeX = left ? 0 : nameE - em(word, geo);
        [...word].forEach((ch, j) => {
            const before = em(word.slice(0, j), geo);
            const deg = start + dir * before * perEm;
            const tilt = below ? deg - 180 : deg;
            glyphs.push({ sprite: s.sprite(null, ch), i, deg, tilt, rE, home: homeX + before });
        });
        const half = (em(word, geo) / 2 + DOT_GAP) * perEm;
        spans.push([at - half, at + half]);
    });

    // Dots along the middle of the ring's band of type, filling the stretches between words.
    const dot = ink(".", geo);
    const dotRE = radE + (xH * SIZE) / 2 + ((dot.a - dot.d) / 2) * DOT * SIZE; // their baseline
    const dotDx = -((dot.r - dot.l) / 2 + dot.l) * DOT * SIZE;
    const dots: { sprite: Sprite; deg: number; along: number }[] = [];
    spans.forEach(([, end], i) => {
        const next = spans[(i + 1) % spans.length][0] + (i + 1 === spans.length ? 360 : 0);
        const arc = ((next - end) * Math.PI * radE) / 180; // in name sizes
        const n = Math.max(1, Math.round(arc / (DOT_EVERY * SIZE)));
        for (let j = 0; j <= n; j++) {
            const deg = end + ((next - end) * j) / n;
            // how far round from nine o'clock, 0..1: the dots come and go in that order
            dots.push({
                sprite: s.sprite(null, "."),
                deg,
                along: ((((deg + 90) % 360) + 360) % 360) / 360,
            });
        }
    });

    const HOLD = 500;
    const STAGGER = 40;
    const FLIGHT = 850;
    const OUT = 1650; // the first word leaves the name
    const BACK = 4300; // and starts back in
    const WORD_GAP = 70; // between one word setting off and the next
    const WORD_LEN = 900;
    const READ = 2800; // the first word lights up
    const READ_GAP = 330;
    const READ_LEN = 560;
    const CLOSE = [5050, 5950];
    const POP = [5950, 6250];
    const INK = [6250, 6550];
    const LINE = [6100, 6650];
    const END = 6750;
    const cover = Math.hypot(m.W, m.H);

    const frame = (t: number) => {
        // the name: from the middle of the screen to the headline
        const u = seg(t, CLOSE[0], CLOSE[1], io3);
        const fs = lerp(fsW, T.fs, u);
        const ox = lerp(W0.x, T.x, u);
        const oy = lerp(W0.y, T.baseY, u);
        const k = fs / T.fs;

        letters.forEach(({ sprite, from, to }, i) => {
            const e = seg(t, HOLD + i * STAGGER, HOLD + i * STAGGER + FLIGHT, io3);
            sprite.set({
                x: lerp(from.x, ox + (to.x - T.x) * k, e),
                y: lerp(old.baseY, oy, e),
                fs: lerp(from.fs, fs, e),
                mix: seg(e, 0.3, 0.7),
                soft: from.soft * (1 - e),
            });
        });

        // The ring is centred on the name.
        const cx = ox + (nameE / 2) * fs;
        const cy = oy - (capH / 2) * fs;
        const fsR = SIZE * fs;

        // Per word, how much it is on the ring: 0 tucked behind the name, 1 in its place.
        const onRing = WORDS.map((_, i) => {
            const out = seg(t, OUT + i * WORD_GAP, OUT + i * WORD_GAP + WORD_LEN, io3);
            const back = seg(t, BACK + i * WORD_GAP, BACK + i * WORD_GAP + WORD_LEN, io3);
            return out * (1 - back);
        });
        // the ring never sits still: it turns at one steady pace from first word out to last in
        const spin = TURN * (seg(t, OUT, BACK + WORD_LEN + 3 * WORD_GAP) - 0.5);
        // each word in turn, clockwise, brightens to the name's colour and fades back
        const lit = WORDS.map((_, i) =>
            Math.pow(
                Math.sin(Math.PI * seg(t, READ + i * READ_GAP, READ + i * READ_GAP + READ_LEN)),
                2,
            ),
        );
        glyphs.forEach(({ sprite, i, deg, tilt, rE, home }) => {
            const w = onRing[i];
            const rx = cx + rE * fs * Math.sin(rad(deg + spin));
            const ry = cy - rE * fs * Math.cos(rad(deg + spin));
            sprite.set({
                x: lerp(ox + home * fs, rx, w),
                y: lerp(oy, ry, w),
                rot: (tilt + spin) * w,
                fs: lerp(fs, fsR, w),
                mix: 1,
                soft: 0.6 * seg(w, 0, 0.5) * (1 - lit[i]),
                op: seg(w, 0.06, 0.35),
            });
        });
        dots.forEach(({ sprite, deg, along }) => {
            const on = seg(t, OUT + 550 + along * 500, OUT + 900 + along * 500);
            const off = seg(t, BACK - 300 + along * 250, BACK - 50 + along * 250);
            sprite.set({
                x: cx,
                y: cy,
                rot: deg + spin,
                ox: dotDx * fs,
                oy: -dotRE * fs,
                fs: DOT * fsR,
                mix: 1,
                soft: 1,
                op: on * (1 - off),
            });
        });

        // The crimson closes onto the full stop at an even rate for its size, then turns to ink.
        const pop = seg(t, POP[0], POP[1]);
        const gone = seg(t, INK[0], INK[1], io3);
        const rr =
            cover * Math.pow(stop.r / cover, u) * (1 + 1.4 * Math.sin(Math.PI * pop) * (1 - pop));
        s.disc(ox + (stop.cx - T.x) * k, oy + (stop.cy - T.baseY) * k, rr * (1 - gone));
        stop.sprite.set({ x: stop.x, y: T.baseY, fs: T.fs, op: gone });

        line(seg(t, LINE[0], LINE[1], io3));
        s.groundAlpha(1 - seg(t, END - 400, END - 50));
    };

    return { duration: END, frame };
}
