// Everything ends in the full stop. The landing's capitals rise one after another into the
// headline's letters, and the crimson screen itself shrinks to a dot that lands as the full stop
// after "Martin". The dotted line under the name then runs out of it.
import { fullStop, io3, lerp, nameLetters, seg, underline, type Built, type Scene } from "./kit";

export function buildFullStop(s: Scene): Built {
    const { m } = s;
    const { T, old } = m;
    const letters = nameLetters(s);
    const stop = fullStop(s);
    const line = underline(s);

    const HOLD = 450;
    const STAGGER = 55;
    const FLIGHT = 950;
    const SHRINK = [1350, 2350];
    const POP = [2350, 2650];
    const INK = [2650, 2950];
    const LINE = [2500, 3150];
    const END = 3250;
    const cover = s.cover(stop.cx, stop.cy);
    const lift = Math.min(m.H * 0.07, 48);

    const frame = (t: number) => {
        letters.forEach(({ sprite, from, to }, i) => {
            const e = seg(t, HOLD + i * STAGGER, HOLD + i * STAGGER + FLIGHT, io3);
            const arc = Math.sin(Math.PI * e);
            sprite.set({
                x: lerp(from.x, to.x, e),
                y: lerp(old.baseY, T.baseY, e) - arc * lift,
                rot: arc * (i % 2 ? 5 : -5),
                fs: lerp(from.fs, T.fs, e),
                mix: seg(e, 0.3, 0.7),
                soft: from.soft * (1 - e),
            });
        });

        // The disc closes at an even rate for its size, like a camera pulling back.
        const shrink = seg(t, SHRINK[0], SHRINK[1], io3);
        const pop = seg(t, POP[0], POP[1]);
        const gone = seg(t, INK[0], INK[1], io3);
        const r =
            cover * Math.pow(stop.r / cover, shrink) * (1 + 1.4 * Math.sin(Math.PI * pop) * (1 - pop));
        s.disc(stop.cx, stop.cy, r * (1 - gone));
        stop.sprite.set({ x: stop.x, y: T.baseY, fs: T.fs, op: gone });

        line(seg(t, LINE[0], LINE[1], io3));
        s.groundAlpha(1 - seg(t, 2450, 3100));
    };

    return { duration: END, frame };
}
