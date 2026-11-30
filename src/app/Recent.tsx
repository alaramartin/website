import Link from "next/link";
import { ArrowRightIcon, ArrowSquareOutIcon } from "@phosphor-icons/react/dist/ssr";
import { external } from "./data/contacts";
import { RECENT } from "./data/recent";

// "Most recently, I:" and the two things under it, each hung off a short red rule. Every item
// is a link: the icon after it says whether it stays on this site or opens somewhere else.
export default function Recent() {
    return (
        <div>
            <p>Most recently, I:</p>
            <ul className="mt-2 max-w-md space-y-1">
                {RECENT.map(({ text, href }) => {
                    const internal = href.startsWith("/");
                    const Icon = internal ? ArrowRightIcon : ArrowSquareOutIcon;
                    const body = (
                        <>
                            {text}
                            <Icon size="0.8em" className="recent-icon" />
                        </>
                    );
                    return (
                        <li key={text}>
                            {internal ? (
                                <Link href={href} className="recent-item">
                                    {body}
                                </Link>
                            ) : (
                                <a href={href} className="recent-item" {...external(href)}>
                                    {body}
                                </a>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
