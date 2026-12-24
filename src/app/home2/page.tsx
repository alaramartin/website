import type { Metadata } from "next";
import HomeBody from "../HomeBody";
import Intro from "../intro/Intro";
import PreviewBar from "../intro/PreviewBar";

export const metadata: Metadata = { robots: { index: false } };

export default function Home() {
    return (
        <main className="relative h-dvh overflow-hidden">
            <HomeBody />
            <Intro kind="fullstop" />
            <PreviewBar />
        </main>
    );
}
