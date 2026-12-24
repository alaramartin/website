import type { Metadata } from "next";
import HomeBody from "./HomeBody";
import Intro from "./intro/Intro";
import { SITE_URL } from "./site";
import JsonLd, { PERSON, PERSON_REF } from "./JsonLd";
import { NAME } from "./data/profile";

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

export default function Home() {
    return (
        <main className="relative h-dvh overflow-hidden">
            <JsonLd data={JSON_LD} />
            <HomeBody />
            <Intro />
        </main>
    );
}
