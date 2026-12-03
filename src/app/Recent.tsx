import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { external } from "./data/contacts";
import { RECENT } from "./data/recent";

export default function Recent() {
    return (
        <div>
            <p>Most recently, I:</p>
            <ul className="mt-2 max-w-md space-y-1">
                {RECENT.map(({ text, href }) => {
                    const internal = href.startsWith("/");
                    const body = (
                        <>
                            {text}
                            <ArrowRightIcon size="0.8em" className="recent-icon" />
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
