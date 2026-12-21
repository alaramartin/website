import type { MDXComponents } from "mdx/types";

// Required by @next/mdx. Writeup styling lives in .prose-writeup (globals.css).
// Links to other sites open in a new tab; in-page links (footnotes and their ↩) and
// links within this site stay in the same tab.
const components: MDXComponents = {
    a: ({ href, ...props }) =>
        href && /^https?:\/\//.test(href) ? (
            <a href={href} target="_blank" rel="noopener noreferrer" {...props} />
        ) : (
            <a href={href} {...props} />
        ),
};

export function useMDXComponents(): MDXComponents {
    return components;
}
