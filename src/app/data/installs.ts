import type { Project } from "./projects";

// How often the counts are fetched again, in seconds. The /projects page revalidates on the
// same schedule.
export const INSTALLS_REVALIDATE = 86400;

const MARKETPLACE_QUERY =
    "https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery";

// Installs from the VS Code Marketplace. Its gallery API is public but undocumented.
async function marketplaceInstalls(id: string): Promise<number> {
    const res = await fetch(MARKETPLACE_QUERY, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json;api-version=3.0-preview.1",
        },
        // filterType 7 matches "publisher.name"; flag 256 includes statistics
        body: JSON.stringify({
            filters: [{ criteria: [{ filterType: 7, value: id }] }],
            flags: 256,
        }),
        next: { revalidate: INSTALLS_REVALIDATE },
        signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`marketplace ${res.status}`);
    const data = await res.json();
    const stats: { statisticName: string; value: number }[] =
        data.results?.[0]?.extensions?.[0]?.statistics ?? [];
    const installs = stats.find((s) => s.statisticName === "install")?.value;
    if (typeof installs !== "number") throw new Error(`marketplace: no installs for ${id}`);
    return installs;
}

// Downloads from Open VSX, the registry VSCodium, Cursor and others install from.
async function openVsxDownloads(id: string): Promise<number> {
    const [namespace, name] = id.split(".");
    const res = await fetch(`https://open-vsx.org/api/${namespace}/${name}`, {
        next: { revalidate: INSTALLS_REVALIDATE },
        signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`open vsx ${res.status}`);
    const { downloadCount } = await res.json();
    if (typeof downloadCount !== "number") throw new Error(`open vsx: no count for ${id}`);
    return downloadCount;
}

// Both stores added together, or null if either one didn't answer.
export async function installCount(id: string): Promise<number | null> {
    try {
        const [a, b] = await Promise.all([marketplaceInstalls(id), openVsxDownloads(id)]);
        return a + b;
    } catch (err) {
        console.warn(`install count for ${id}:`, err);
        return null;
    }
}

// The projects with an `extension` get "N users" as their highlight, N rounded down to the
// hundred. A project whose count can't be fetched keeps the highlight written in projects.ts.
export async function withInstallCounts(projects: Project[]): Promise<Project[]> {
    return Promise.all(
        projects.map(async (p) => {
            if (!p.extension) return p;
            const count = await installCount(p.extension);
            if (count === null) return p;
            const rounded = Math.floor(count / 100) * 100;
            return { ...p, highlight: `${rounded.toLocaleString("en-US")} users` };
        }),
    );
}
