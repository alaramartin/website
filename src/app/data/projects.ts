import type { Media } from "../hacks/hacks";

export type Link = { label: string; href: string };

export type Project = {
    name: string;
    // "YYYY-MM"; mostly the repo's created_at month
    date: string;
    // may contain inline links written as [text](url)
    description: string;
    stack: string[];
    github: string;
    // one link, or a list for a project that lives at more than one address; they show in order
    live?: Link | Link[];
    post?: Link;
    hackathon?: { event: string; result?: string };
    // a short claim shown as a pill next to the name, e.g. "coauthored paper"
    highlight?: string;
    // a VS Code extension's "publisher.name": its pill shows the installs from the VS Code
    // Marketplace and Open VSX added together (see installs.ts), and `highlight` is what it
    // shows when those can't be fetched
    extension?: string;
    // the slug of this project's writeup (src/writeups/<slug>.mdx): adds "Read the writeup" to
    // its row, and its links to the writeup page
    writeup?: string;
    // pictures and videos shown as small thumbnails under the links, three in view and the rest
    // a sideways scroll away; files go in
    // public/projects/, e.g. { type: "image", src: "/projects/dock-cleanup.png", alt: "…" }.
    // For a video, `poster` is the still shown before it plays (its first frame if left out).
    media?: Media[];
    // listed under "extras" at the bottom of /projects, in this group
    extra?: ExtraGroup;
};

// the groups under "extras", in the order they're shown
export const EXTRA_GROUPS = ["laptop tools", "past websites", "misc"] as const;
export type ExtraGroup = (typeof EXTRA_GROUPS)[number];

// Newest first; ties keep the order they're listed in.
export const PROJECTS: Project[] = [
    {
        name: "Mac Remote",
        extra: "laptop tools",
        date: "2026-12",
        description:
            "Control a Mac from your phone, from any network: brightness, volume, audio devices, media keys, Wi-Fi, dark mode, lock and sleep, with live state. You can also type a message on the phone and it shows up in the middle of the Mac's screen.",
        stack: ["Swift", "TypeScript", "Cloudflare Workers", "WebSockets", "Passkeys"],
        github: "https://github.com/alaramartin/mac-remote",
    },
    {
        name: "Claude Phone Use",
        date: "2026-11",
        description:
            "Give Claude context from your phone screen to answer questions & carry out tasks autonomously, without switching to the Claude app. Activate through the Control Center. Works on iOS, Android PoC.",
        stack: ["Swift", "TypeScript", "Kotlin"],
        github: "https://github.com/alaramartin/claude-phone-use",
        media: [
            {
                type: "video",
                src: "/projects/claude-phone-android.mp4",
                alt: "Android Demo",
            },
            {
                type: "video",
                src: "/projects/claude-phone-ios.mp4",
                alt: "iOS Demo",
            },
        ],
    },
    {
        name: "zkReceipt",
        date: "2026-11",
        description:
            "Verify the correct model was served before paying for inference. Pay into escrow on Arc, and EZKL checks the model's proof before releasing funds. Inspired by Anthropic's recent [FlashProve paper](https://www.anthropic.com/research/provable-inference).",
        stack: ["Solidity", "TypeScript", "Python", "Arc", "zkSNARKs"],
        github: "https://github.com/alaramartin/zkreceipt",
    },
    {
        name: "Dock Cleanup",
        extra: "laptop tools",
        date: "2026-11",
        description:
            "A Mac menu bar app and Raycast extension. Drag a box over icons in your Dock and those apps quit and get removed from it.",
        stack: [
            "Swift",
            "TypeScript",
            "Raycast API",
            "macOS Accessibility API",
        ],
        github: "https://github.com/alaramartin/dock-cleanup",
        live: {
            label: "raycast store",
            href: "https://www.raycast.com/alara_martin/dock-cleanup",
        },
    },
    {
        name: "Menubar Todo",
        extra: "laptop tools",
        date: "2026-10",
        description:
            "A tiny to-do list in the Mac menu bar. Your one top goal sits in the middle of the menu bar, so it's always in view.",
        stack: ["Swift", "AppKit", "SwiftUI", "macOS Accessibility API"],
        github: "https://github.com/alaramartin/menubar-todo",
        live: {
            label: "download",
            href: "https://github.com/alaramartin/menubar-todo/releases/latest",
        },
    },
    {
        name: "Yet Another Personal Website",
        extra: "past websites",
        date: "2026-10",
        description: "My current personal website.",
        stack: ["React", "NextJS", "TailwindCSS", "TypeScript", "HTML/CSS"],
        github: "https://github.com/alaramartin/website",
        live: {
            label: "alaramartin.com",
            href: "https://alaramartin.com",
        },
    },
    // hackathon projects: hidden from the projects pages for now (they live on /hacks)
    /*
    {
        name: "Tab",
        date: "2026-10",
        description:
            "Autocomplete for your entire Mac. It predicts your next action and pays in one keypress on Tempo.",
        stack: ["TypeScript", "HTML/CSS"],
        github: "https://github.com/alaramartin/paradigmhacks",
        post: {
            label: "x",
            href: "https://x.com/alara_martin_/status/2110875781819928838",
        },
        hackathon: { event: "Paradigm Frontiers" },
    },
    {
        name: "Cash Cow",
        date: "2026-10",
        description:
            "An accountability platform where you stake AUSD on your own deadlines and other people bet on the outcome. AI agents check GitHub and Canvas to see if the task got done.",
        stack: ["Solidity"],
        github: "https://github.com/cabbles/b-bhacks",
        hackathon: { event: "B@BHacks 2.0", result: "2nd most creative" },
    },
    {
        name: "ORIGIN",
        date: "2026-09",
        description:
            "A root-cause analysis agent for GPU cluster failures that builds a dependency graph from raw telemetry. Beat the sponsor's solution at $0 inference cost.",
        stack: ["Python", "Docker"],
        github: "https://github.com/alaramartin/mantisgridhacks",
        post: { label: "linkedin", href: "https://lnkd.in/p/gX2muBUr" },
        hackathon: {
            event: "MantisGrid AI Infra",
            result: "1st place grand prize",
        },
    },
    {
        name: "SafePath",
        date: "2026-09",
        description:
            "Renders any walking route as night-time video, fusing OpenStreetMap routing, Mapillary imagery, streetlight outages and weather.",
        stack: ["TypeScript", "React", "NextJS", "Python", "HTML/CSS"],
        github: "https://github.com/alaramartin/viskohacks",
        post: {
            label: "x",
            href: "https://x.com/alara_martin_/status/2098924619831161147",
        },
        hackathon: { event: "Live Models (Visko x Reactor)", result: "2nd place" },
    },
    */
    {
        name: "Redirect",
        date: "2026-07",
        description:
            "A Chrome extension to limit your screen time, track your usage, and redirect you to a more productive website.",
        stack: ["React", "TypeScript", "HTML/CSS", "Chrome API"],
        github: "https://github.com/alaramartin/redirect",
        live: {
            label: "chrome web store",
            href: "https://chromewebstore.google.com/detail/redirect-rerouting-your-s/codaengcdkfgecfakjdpclppcpnmoglh",
        },
    },
    /*
    {
        name: "UX-Agent",
        date: "2026-05",
        description:
            "An agent pipeline that watches real PostHog feature analytics and ships UI updates on its own, based on what users actually do.",
        stack: ["TypeScript", "React", "NextJS", "TailwindCSS", "Python", "HTML/CSS"],
        github: "https://github.com/AzizAkturin/TeamSnorlax-UX-Agent",
        hackathon: { event: "Nozomio", result: "best use of tensorlake" },
    },
    */
    {
        name: "Alternate Website",
        extra: "past websites",
        date: "2025-11",
        description:
            "A sillier, interactive version of my personal website. Try typing something! Also, color palette updates automatically based on what song I'm currently listening to, pulled using the Spotify API.",
        stack: ["React", "NextJS", "TailwindCSS", "TypeScript", "HTML/CSS"],
        github: "https://github.com/alaramartin/alarming-clock",
        live: {
            label: "clock.alaramartin.com",
            href: "https://clock.alaramartin.com",
        },
        media: [
            {
                type: "image",
                src: "/projects/clock-website.png",
                alt: "Clock website screenshot",
            },
        ],
    },
    {
        name: "Website",
        extra: "past websites",
        date: "2025-10",
        description: "My first ever personal website.",
        stack: ["React", "NextJS", "TailwindCSS", "TypeScript", "HTML/CSS"],
        github: "https://github.com/alaramartin/website-plain",
        live: {
            label: "me.alaramartin.com",
            href: "https://me.alaramartin.com",
        },
        media: [
            {
                type: "image",
                src: "/projects/website.png",
                alt: "Website screenshot",
            },
        ],
    },
    {
        name: "HIPSTER-AI",
        date: "2025-09",
        description:
            "Computer vision model for X-ray quality analysis: Faster-RCNN backbone, finetuned for a keypoint detection task, achieving 1.70mm MPJPE. Built while interning at the Stanford AI Development and Evaluation Lab. Coauthored a paper analyzing the dataset, model development, and results; currently under review for publication at a peer-reviewed journal.",
        stack: ["PyTorch", "Python", "Git"],
        github: "https://github.com/stanfordaide/hipster-ai",
        highlight: "coauthored paper",
    },
    {
        name: "PKL Viewer",
        date: "2025-08",
        description:
            "View Python pickle (.pkl) files directly in the VS Code editor, quickly and safely.",
        stack: [
            "TypeScript",
            "Python",
            "VS Code API",
            "HTML/CSS",
            "JavaScript",
        ],
        github: "https://github.com/alaramartin/pkl-viewer",
        extension: "alarm.pkl-viewer",
        highlight: "30,000 users",
        live: [
            {
                label: "vs code marketplace",
                href: "https://marketplace.visualstudio.com/items?itemName=alarm.pkl-viewer",
            },
            {
                label: "openvsx",
                href: "https://open-vsx.org/extension/alarm/pkl-viewer",
            },
        ],
        media: [
            {
                type: "image",
                src: "/projects/pkl-default.png",
                alt: "PKL Viewer in action; default, pickletools view",
            },
            {
                type: "image",
                src: "/projects/pkl-full.png",
                alt: "PKL Viewer in action; full expanded view",
            },
        ],
    },
    {
        name: "DICOM Viewer",
        date: "2025-08",
        description:
            "View DICOM images and edit metadata side-by-side, right in your VS Code editor.",
        stack: ["TypeScript", "JavaScript", "VS Code API", "HTML/CSS"],
        github: "https://github.com/alaramartin/dicom-viewer",
        extension: "alarm.dicom-viewer",
        highlight: "5,000 users",
        live: [
            {
                label: "vs code marketplace",
                href: "https://marketplace.visualstudio.com/items?itemName=alarm.dicom-viewer",
            },
            {
                label: "openvsx",
                href: "https://open-vsx.org/extension/alarm/dicom-viewer",
            },
        ],
        media: [
            {
                type: "image",
                src: "/projects/dicom-viewer.png",
                alt: "DICOM Viewer in action",
            },
        ],
    },
    {
        name: "DICOM Anonymizer",
        extra: "misc",
        date: "2025-07",
        description:
            "Strips patient information from a folder of DICOM scans so the dataset can be shared: de-identifies the metadata and filenames, checks the result, and keeps a private key for mapping the files back. Built at the Stanford AI Development and Evaluation Lab.",
        stack: ["Python", "pydicom", "Conda"],
        github: "https://github.com/stanfordaide/dicom-anonymizer",
    },
    {
        name: "AP Score Reveal",
        extra: "misc",
        date: "2025-07",
        description:
            "Chrome extension that hides AP scores until clicked and plays custom sounds and animations for each reveal.",
        stack: ["TypeScript", "React", "Chrome API", "HTML/CSS", "TailwindCSS"],
        github: "https://github.com/alaramartin/ap-score-cover",
        live: {
            label: "chrome web store",
            href: "https://chromewebstore.google.com/detail/ap%C2%AE-exam-score-reveal/mhjggldhegkdodlneehpkhpjbgmpohak",
        },
    },
];

// "Claude Phone Use" → "claude-phone-use": the row's id on /projects, so /projects#claude-phone-use
// opens with that project expanded.
export const projectSlug = (name: string) =>
    name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

// "2025-10" → "oct 2025"
export const formatDate = (date: string) =>
    new Date(`${date}-01T00:00:00Z`)
        .toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
        })
        .toLowerCase();

export const liveLinks = (p: Project): Link[] =>
    p.live ? [p.live].flat() : [];

export const linksOf = (p: Project): Link[] => [
    { label: "github", href: p.github },
    ...liveLinks(p),
    ...(p.post ? [p.post] : []),
];

const INLINE_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

// Splits a description into plain text and { label, href } links.
export function descriptionParts(text: string): (string | Link)[] {
    const parts: (string | Link)[] = [];
    let last = 0;
    for (const m of text.matchAll(INLINE_LINK)) {
        if (m.index > last) parts.push(text.slice(last, m.index));
        parts.push({ label: m[1], href: m[2] });
        last = m.index + m[0].length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts;
}

// The description with link syntax removed, for metadata.
export function plainDescription(text: string): string {
    return text.replace(INLINE_LINK, "$1");
}
