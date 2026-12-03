import type { Metadata } from "next";
import Corners from "../Corners";
import Nav from "../Nav";
import JsonLd, { PERSON_REF } from "../JsonLd";
import { CONTACTS, external } from "../data/contacts";
import { EMAIL, NAME } from "../data/profile";
import { SITE_URL } from "../site";

export const metadata: Metadata = {
    title: "Contact",
    description: `How to reach ${NAME}: email ${EMAIL}, or message on ${CONTACTS.filter(
        (c) => c.label !== "Email",
    )
        .map((c) => c.label)
        .join(", ")}.`,
    alternates: { canonical: "/contact" },
};

export default function Contact() {
    return (
        <main className="relative h-dvh overflow-hidden">
            <JsonLd
                data={{
                    "@type": "ContactPage",
                    url: `${SITE_URL}/contact`,
                    name: `Contact ${NAME}`,
                    mainEntity: PERSON_REF,
                }}
            />
            <h1 className="sr-only">Contact {NAME}</h1>
            <div className="absolute inset-x-0 top-[30%] mx-auto max-w-2xl px-8">
                <ul>
                    {CONTACTS.map(({ label, handle, href }) => (
                        <li key={label} className="index-row">
                            <a
                                href={href}
                                {...external(href)}
                                className="contact-row grid grid-cols-[5.5rem_1fr] items-baseline gap-x-4 py-2.5"
                            >
                                <span className="font-mono text-sm text-[var(--muted)] opacity-70">
                                    {label.toLowerCase()}
                                </span>
                                <span className="index-name text-lg">{handle}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
            <Nav />
            <Corners />
        </main>
    );
}
