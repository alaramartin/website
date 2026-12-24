import type { Metadata } from "next";
import Link from "next/link";
import Corners from "./Corners";
import Headline from "./Headline";
import Nav from "./Nav";
import Whale from "./Whale";
import { SITE_URL } from "./site";
import JsonLd, { PERSON, PERSON_REF } from "./JsonLd";
import { NAME } from "./data/profile";
import Recent from "./Recent";
import Affiliations from "./Affiliations";

export const metadata: Metadata = {
    alternates: {
        canonical: "/",
        types: { "application/rss+xml": [{ url: "/feed.xml", title: NAME }] },
    },
};

const JSON_LD = {
    "@graph": [
        {
            "@type": "ProfilePage",
            "@id": `${SITE_URL}/#profile`,
            url: SITE_URL,
            name: NAME,
            mainEntity: PERSON,
        },
        {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: NAME,
            url: SITE_URL,
            author: PERSON_REF,
            about: PERSON_REF,
        },
    ],
};

// The space between the sections under the headline: 1rem plus --section-gap (2.5rem, less on short
// phones), which the fanned-out headline eats into (evenly, down to 1rem each) before it pushes
// them down. --fan-drop is set by Headline,
// and Headline counts the [data-fan-slack] part as room it can use.
function SectionGap() {
    return (
        <div aria-hidden className="pb-4">
            <div
                data-fan-slack
                style={{
                    height: "max(0px, calc(var(--section-gap, 2.5rem) - var(--fan-drop, 0px) / 2))",
                }}
            />
        </div>
    );
}

export default function Home() {
    return (
        <main className="relative h-dvh overflow-hidden">
            <JsonLd data={JSON_LD} />
            <Whale />
            <Nav />

            {/* Phones: centred in the space between the nav and the affiliations along the bottom,
                with the gaps between sections closing up on short screens so it all fits. Touch
                tablets keep bottom padding so the fan stops short of the affiliations; on phones
                the fan's own bottom margin already keeps it clear, and with a mouse they fade out
                while the fan is open. */}
            <div className="absolute inset-x-8 top-12 bottom-12 flex flex-col justify-center-safe [--section-gap:clamp(0.5rem,40dvh_-_13.5rem,2.5rem)] md:contents md:[--section-gap:2.5rem]">
                <div
                    data-whale-avoid
                    className="relative md:absolute md:left-[36%] md:top-[max(5rem,calc(45dvh-12rem))] md:[@media(hover:none)]:pb-24"
                >
                    <Headline />
                    <p className="mt-6 max-w-md">
                        I study Applied Math and Data Science at UC Berkeley. I
                        also{" "}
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
                    {/* Phones leave this out for the room the affiliations take; contact is in the nav. */}
                    <div className="max-md:hidden">
                        <SectionGap />
                        <p>
                            I&apos;m always working on things.{" "}
                            <Link href="/contact" className="link">
                                Reach out!
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <Affiliations />

            <Corners />
        </main>
    );
}
