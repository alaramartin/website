// Read by llms.txt, the RSS feed and the JSON-LD; none of it is shown on a page. Keep every line
// something a stranger could check.
import { SITE_URL } from "../site";

export const NAME = "Alara Martin";
export const EMAIL = "me@alaramartin.com";

// The homepage meta description and the RSS feed description. Keep it the same as the LinkedIn
// headline and the GitHub and X bios.
export const SUMMARY =
    "I study Applied Math and Data Science at UC Berkeley, do AI research at Stanford and UCSF, and build developer tools, including a VS Code extension with over 30,000 installs. Four hackathon wins in 2026.";

// SUMMARY in the third person, for text only machines read: llms.txt and the JSON-LD description.
export const MACHINE_SUMMARY =
    "Alara Martin studies Applied Math and Data Science at UC Berkeley, does AI research at Stanford and UCSF, and builds developer tools, including a VS Code extension with over 30,000 installs. Four hackathon wins in 2026.";

export type Fact = { text: string; href?: string };
export type Section = { label: string; facts: Fact[] };

// The llms.txt sections after the summary. `href` can be on this site or anywhere else.
export const FACTS: Section[] = [
    {
        label: "studying",
        facts: [
            { text: "Applied Math and Data Science, UC Berkeley, class of 2029" },
            { text: "Before that: Foothill College (Dean's List) and Palo Alto High School" },
        ],
    },
    {
        label: "research",
        facts: [
            {
                text: "Student researcher, Sohn Lab at UCSF: interpretability and evals for catching failure modes in LLM analyses of radiology reports",
                href: "https://sohnlab.ucsf.edu/research",
            },
            {
                text: "AI research intern, AI Development and Evaluation Lab at Stanford: a keypoint detection model for hip X-ray QA (94% accuracy, 1.7mm median error), co-author on a paper under review",
                href: "https://github.com/stanfordaide/hipster-ai",
            },
        ],
    },
    {
        label: "hackathons",
        facts: [
            {
                text: "1st place grand prize ($4,000), MantisGrid AI Infrastructure Hackathon",
                href: "https://github.com/alaramartin/mantisgridhacks",
            },
            {
                text: "2nd place overall ($2,000), Live Models Hackathon (Visko x Reactor)",
                href: "https://github.com/alaramartin/viskohacks",
            },
            {
                text: "2nd most creative ($500), B@BHacks 2.0",
                href: "https://github.com/cabbles/b-bhacks",
            },
            {
                text: "Best use of TensorLake, Nozomio Hackathon",
                href: "https://github.com/AzizAkturin/TeamSnorlax-UX-Agent",
            },
            { text: "Demoed on stage at Paradigm Frontiers", href: "/hacks" },
        ],
    },
    {
        label: "shipped",
        facts: [
            {
                text: "PKL Viewer, a VS Code extension: 30,000+ installs",
                href: "https://marketplace.visualstudio.com/items?itemName=alarm.pkl-viewer",
            },
            {
                text: "DICOM Viewer, a VS Code extension: 5,000+ installs",
                href: "https://marketplace.visualstudio.com/items?itemName=alarm.dicom-viewer",
            },
            {
                text: "Dock Cleanup, on the Raycast Store",
                href: "https://www.raycast.com/alara_martin/dock-cleanup",
            },
            {
                text: "Redirect, on the Chrome Web Store",
                href: "https://chromewebstore.google.com/detail/redirect-rerouting-your-s/codaengcdkfgecfakjdpclppcpnmoglh",
            },
            { text: "Everything else", href: "/projects" },
        ],
    },
    {
        label: "also",
        facts: [
            { text: "Education and engineering team, Blockchain at Berkeley" },
            { text: "Project review lead, Hack Club Athena" },
            { text: "Founded a Girls Who Code outreach program teaching elementary schoolers to code" },
        ],
    },
];

// `knowsAbout` in JSON-LD
export const KNOWS_ABOUT = [
    "Machine learning",
    "AI agents",
    "LLM interpretability",
    "LLM evaluation",
    "Medical imaging",
    "Computer vision",
    "PyTorch",
    "Developer tools",
    "VS Code extensions",
    "Chrome extensions",
    "macOS apps",
    "Swift",
    "TypeScript",
    "Python",
    "Next.js",
    "React",
    "Solidity",
    "Zero-knowledge proofs",
    "Applied mathematics",
    "Data science",
];

// `affiliation` in JSON-LD
export const AFFILIATIONS = [
    {
        "@type": "CollegeOrUniversity",
        name: "University of California, Berkeley",
        sameAs: "https://www.berkeley.edu",
    },
    {
        "@type": "ResearchOrganization",
        name: "Sohn Lab, University of California, San Francisco",
        url: "https://sohnlab.ucsf.edu",
    },
    {
        "@type": "ResearchOrganization",
        name: "AI Development and Evaluation Lab, Stanford University",
    },
];

export const ALUMNI_OF = [
    { "@type": "CollegeOrUniversity", name: "Foothill College" },
    { "@type": "HighSchool", name: "Palo Alto High School" },
];

export const PERSON_ID = `${SITE_URL}/#person`;
