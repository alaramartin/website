import { HACKS } from "./hacks/hacks";
import {
    AFFILIATIONS,
    ALUMNI_OF,
    EMAIL,
    KNOWS_ABOUT,
    NAME,
    PERSON_ID,
    MACHINE_SUMMARY,
} from "./data/profile";
import { SITE_URL, SOCIAL_URLS } from "./site";

// Other pages point at this Person by @id instead of repeating it.
export const PERSON = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: NAME,
    givenName: "Alara",
    familyName: "Martin",
    url: SITE_URL,
    email: `mailto:${EMAIL}`,
    image: `${SITE_URL}/opengraph-image.png`,
    description: MACHINE_SUMMARY,
    jobTitle: "Student researcher",
    affiliation: AFFILIATIONS,
    alumniOf: ALUMNI_OF,
    knowsAbout: KNOWS_ABOUT,
    // "1st place grand prize, mantisgrid ai infrastructure (2026)"
    award: HACKS.filter((h) => h.result).map(
        (h) => `${h.result}, ${h.event} (${h.date.slice(0, 4)})`,
    ),
    homeLocation: { "@type": "Place", name: "Berkeley, California" },
    sameAs: SOCIAL_URLS,
};

export const PERSON_REF = { "@id": PERSON_ID };

export default function JsonLd({ data }: { data: object }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(
                    /</g,
                    "\\u003c",
                ),
            }}
        />
    );
}
