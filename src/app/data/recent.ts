// Each line finishes the sentence "Most recently, I ...". `href` can be a page on this site or a
// full URL, which opens in a new tab. "/projects#<slug>" opens /projects with that project
// expanded, e.g. "/projects#claude-phone-use".
export type Recent = { text: string; href: string };

export const RECENT: Recent[] = [
    {
        text: "Made a phone use control center extension for Claude",
        href: "/projects#claude-phone-use",
    },
    {
        text: "Demoed on-stage at the Paradigm Frontiers conference",
        href: "/hacks",
    },
    {
        text: "Joined the Sohn Lab at UCSF working on interp and evals for LLMs in radiology",
        href: "https://sohnlab.ucsf.edu/research",
    },
];
