import { external } from "./data/contacts";
import { EXPERIENCE } from "./data/experience";

// In the nav's lowercase mono: along the bottom between the corners on wide screens, and on their
// own lines above the icons on narrower ones.
export default function Affiliations() {
    return (
        <ul
            data-whale-avoid
            className="affil-strip absolute bottom-12 left-4 flex flex-col font-mono text-[0.8rem] leading-[1.25] lowercase text-[var(--muted)] opacity-80 xl:bottom-4 xl:left-1/2 xl:-translate-x-1/2 xl:flex-row xl:gap-7 xl:whitespace-nowrap xl:text-[0.85rem] xl:opacity-70"
        >
            {EXPERIENCE.map(({ role, orgs }) => (
                <li key={role}>
                    {role} @{" "}
                    {orgs.map((org, i) => (
                        <span key={org.name}>
                            {i > 0 && ", "}
                            <a href={org.href} className="link" {...external(org.href)}>
                                {org.name}
                            </a>
                        </span>
                    ))}
                </li>
            ))}
        </ul>
    );
}
