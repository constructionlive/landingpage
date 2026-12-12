import type { Metadata } from "next";
import LocalContent from "./local-content";
import { getWorkLiveRelease } from "../open/releases";
import { absoluteUrl } from "@/lib/site";

/* WorkLive's page. The URL stays /local because emails and links already
   point here; it used to be the page for the Electron desktop app, which
   WorkLive replaces.

   Server component so the release manifest is read on the server and the
   version, size and date ship in the HTML — a download page whose version line
   arrives after hydration looks broken for the first second, and it is the one
   line a cautious buyer reads before clicking.

   The interactive half (the FAQ accordion, the scroll animations) lives in
   local-content.tsx, the same split the homepage uses. */

export const metadata: Metadata = {
	title: "WorkLive: the AI office on your own computer | Free Mac app | construction.live",
	description:
		"WorkLive is a free Mac app that runs construction.live's AI office entirely on your machine: a local backend, your own model providers, a sandbox and a browser for the agents, and a meeting recorder that needs no calendar. Apple Silicon; Windows next.",
	alternates: { canonical: absoluteUrl("/local") },
	openGraph: {
		title: "WorkLive: the AI office on your own computer",
		description:
			"A free app that runs construction.live's AI office entirely on your own computer, with the model providers you choose. Drawing Bench takeoff, documents, meetings and agents, on your machine.",
		url: absoluteUrl("/local"),
		type: "website",
	},
};

/* Ten minutes. Matches the fetches in app/open/releases.ts, so a new .dmg
   appears on the site within the window without anyone deploying. */
export const revalidate = 600;

export default async function LocalPage() {
	const release = await getWorkLiveRelease();
	return <LocalContent release={release} />;
}
