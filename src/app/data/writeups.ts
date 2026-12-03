import type { ComponentType } from "react";
import { readdirSync } from "node:fs";
import path from "node:path";

// Every writeup is an .mdx file in src/writeups (files starting with "_" are skipped) that
// exports its own metadata:
//
//   export const metadata = {
//       title: "How I built X",
//       date: "2026-11-30",
//       description: "One or two sentences for the box on /projects.",
//       updated: "2026-12-15", // optional: the last real edit, if it's later than `date`
//   };
//
// The file name is the slug, and the writeup lives at /projects/<slug>.
export type WriteupMeta = {
    title: string;
    date: string;
    description: string;
    updated?: string;
};
export type Writeup = WriteupMeta & { slug: string };

const DIR = path.join(process.cwd(), "src/writeups");

export const writeupSlugs = () =>
    readdirSync(DIR)
        .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
        .map((f) => f.slice(0, -".mdx".length));

export async function getWriteup(slug: string) {
    const mod = await import(`@/writeups/${slug}.mdx`);
    return {
        Body: mod.default as ComponentType,
        meta: { ...(mod.metadata as WriteupMeta), slug } as Writeup,
    };
}

// Newest first.
export async function getWriteups(): Promise<Writeup[]> {
    const all = await Promise.all(
        writeupSlugs().map(async (slug) => (await getWriteup(slug)).meta),
    );
    return all.sort((a, b) => b.date.localeCompare(a.date));
}

// "2026-11-30" → "nov 30, 2026"
export const formatWriteupDate = (date: string) =>
    new Date(`${date}T00:00:00Z`)
        .toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
        })
        .toLowerCase();
