import type { Metadata } from "next";
import Link from "next/link";
import Corners from "./Corners";
import Headline from "./Headline";
import Nav from "./Nav";
import Whale from "./Whale";
import { SITE_URL, SOCIAL_URLS } from "./site";
import Recent from "./Recent";

export const metadata: Metadata = {
    alternates: { canonical: "/" },
    description:
        "I study Applied Math and Data Science at UC Berkeley. I also build things and win hackathons.",
};

// Tells search engines who the site is about and which profiles are the same person.
const JSON_LD = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Person",
            "@id": `${SITE_URL}/#person`,
            name: "Alara Martin",
            url: SITE_URL,
            image: `${SITE_URL}/opengraph-image.png`,
            jobTitle: "Student",
            affiliation: {
                "@type": "CollegeOrUniversity",
                name: "University of California, Berkeley",
            },
            sameAs: SOCIAL_URLS,
        },
        {
            "@type": "WebSite",
            name: "Alara Martin",
            url: SITE_URL,
            author: { "@id": `${SITE_URL}/#person` },
        },
    ],
};

// The space between the sections under the headline: 3.5rem, which the fanned-out headline eats
// into (evenly, down to 1.5rem each) before it pushes them down. --fan-drop is set by Headline,
// and Headline counts the [data-fan-slack] part as room it can use.
function SectionGap() {
    return (
        <div aria-hidden className="pb-4">
            <div
                data-fan-slack
                style={{ height: "max(0px, calc(2.5rem - var(--fan-drop, 0px) / 2))" }}
            />
        </div>
    );
}

export default function Home() {
    return (
        <main className="relative h-dvh overflow-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c"),
                }}
            />
            <Whale />
            <Nav />

            <div
                data-whale-avoid
                className="absolute left-8 right-8 top-[max(6rem,min(32%,calc(100dvh-30rem)))] md:left-[36%] md:right-auto md:top-[max(5rem,calc(45dvh-12rem))]"
            >
                <Headline />
                <p className="mt-6 max-w-md">
                    I study Applied Math and Data Science at UC Berkeley. I also{" "}
                    <Link href="/projects" className="link">
                        build cool projects
                    </Link>{" "}
                    and{" "}
                    <Link href="/hacks" className="link">
                        win hackathons
                    </Link>
                    .
                </p>

                <SectionGap />
                <Recent />
                <SectionGap />
                <p>
                    I&apos;m always working on things.{" "}
                    <Link href="/contact" className="link">
                        Reach out!
                    </Link>
                </p>
            </div>

            <Corners />
        </main>
    );
}
