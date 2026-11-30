// The "Most recently, I:" list on the homepage. Keep it to two lines:
// one personal project, then one win or contribution that isn't a personal project.
// Each line finishes the sentence "Most recently, I ...". `href` can be a page on this
// site ("/projects/...") or a full URL (GitHub, a live link, a post), which opens in a new tab.
export type Recent = { text: string; href: string };

export const RECENT: Recent[] = [
    {
        text: "Made a phone use control center extension for Claude",
        href: "/projects",
    },
    {
        text: "Demoed on-stage at the Paradigm Frontiers conference",
        href: "/hacks",
    },
];
