import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_URL } from "./site";
import { NAME, SUMMARY } from "./data/profile";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: NAME, template: `%s · ${NAME}` },
  description: SUMMARY,
  applicationName: NAME,
  authors: [{ name: NAME, url: SITE_URL }],
  creator: NAME,
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: NAME }] } },
  openGraph: {
    type: "website",
    siteName: NAME,
    locale: "en_US",
    // Rendered by video/og; the OG image is a frame from it.
    videos: [{ url: `${SITE_URL}/og.mp4`, type: "video/mp4", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", creator: "@alara_martin_" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the system theme before first paint so there's no light flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if (matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.classList.add("dark")`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
