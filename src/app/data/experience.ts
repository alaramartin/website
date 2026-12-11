// The affiliations along the bottom of the homepage, each shown as "role @ org, org".
export type Org = { name: string; href: string };
export type Experience = { role: string; orgs: Org[] };

export const EXPERIENCE: Experience[] = [
    {
        role: "research",
        orgs: [
            { name: "Stanford", href: "https://aide.stanford.edu" },
            { name: "UCSF", href: "https://sohnlab.ucsf.edu/research" },
        ],
    },
    {
        role: "education",
        orgs: [{ name: "Blockchain at Berkeley", href: "https://blockchain.studentorg.berkeley.edu" }],
    },
    {
        role: "project reviews",
        orgs: [{ name: "Hack Club", href: "https://athena.hackclub.com" }],
    },
];
