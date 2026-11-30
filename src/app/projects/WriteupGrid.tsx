import Link from "next/link";
import { formatWriteupDate, type Writeup } from "../data/writeups";

// The writeups, two to a row above the project list. Each box is one link to the writeup; a long
// description is cut off with an ellipsis after two lines.
export default function WriteupGrid({ writeups }: { writeups: Writeup[] }) {
    if (!writeups.length) return null;
    return (
        <section aria-label="Writeups">
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {writeups.map((w) => (
                    <li key={w.slug} className="flex">
                        <Link href={`/projects/${w.slug}`} className="writeup-box">
                            <time
                                dateTime={w.date}
                                className="font-mono text-sm text-[var(--muted)] opacity-70"
                            >
                                {formatWriteupDate(w.date)}
                            </time>
                            <span className="writeup-box-title mt-1 text-lg leading-snug">
                                {w.title}
                            </span>
                            <span className="mt-1.5 line-clamp-2 text-[0.95rem] leading-snug text-[var(--muted)]">
                                {w.description}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
