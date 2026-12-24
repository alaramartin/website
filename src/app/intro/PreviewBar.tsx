"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const OPTIONS = [2, 4];

// Preview only: flips between the intro options and plays the current one again.
export default function PreviewBar() {
    const pathname = usePathname();
    return (
        <div className="intro-bar font-mono">
            {OPTIONS.map((n) => (
                <Link
                    key={n}
                    href={`/home${n}`}
                    aria-current={pathname === `/home${n}` ? "page" : undefined}
                >
                    {n}
                </Link>
            ))}
            <button type="button" onClick={() => window.dispatchEvent(new Event("intro-replay"))}>
                replay
            </button>
        </div>
    );
}
