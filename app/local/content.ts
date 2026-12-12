import {
	Lock,
	KeyRound,
	UserX,
	Bot,
	Terminal,
	Globe,
	Mic,
	Ruler,
	FileText,
	Share2,
	Palette,
	Laptop,
	Users,
	Server,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* Content model for /local — WorkLive, the desktop app.

   WorkLive is construction.live's AI office running entirely on your own
   computer. It replaced the Electron "construction.live desktop app" this
   page used to sell; the URL stays because emails and links point here.

   The page argues the same thing /hardware argues (your project data stays
   under your control) at the bottom rung of the ladder: one person, one
   computer. THE_LADDER below is what keeps the two pages from competing for
   the same reader.

   Capabilities listed here are the ones built into the app. Anything we
   cannot see in the product does not get claimed on this page. WorkLive is
   free (owner, 12-12); it does not update itself yet, so nothing here says
   it does. */

/* ── Platforms ───────────────────────────────────────────────────────────
   Apple Silicon first. Windows is shown as a stated "coming soon" rather
   than a button until the manifest carries a Windows build, so nobody clicks
   something that cannot deliver — and rather than omitting it, because a
   PC-heavy office needs to know it is coming. */
export const PLATFORM = {
	requirement: "Mac with Apple Silicon",
	note: "Apple Silicon only today. Windows is coming next; there is no Intel Mac or Linux build.",
};

/* ── Headline facts ───────────────────────────────────────────────────────
   Deliberately not a speed or size claim: we have not measured WorkLive on a
   range of machines, and a number we cannot stand behind is worse than none. */
export const STATS = [
	{ value: "Free", label: "No account, no trial, no card" },
	{ value: "Local", label: "Backend, files and the agents' workspace on your computer" },
	{ value: "Your models", label: "OpenRouter, any OpenAI-compatible service, or a local model" },
	{ value: "Apple Silicon", label: "Windows coming next" },
];

/* ── What is in it ──────────────────────────────────────────────────────── */
export interface Capability {
	icon: LucideIcon;
	title: string;
	detail: string;
}

export const CAPABILITIES: Capability[] = [
	{
		icon: Bot,
		title: "The AI office, on your machine",
		detail:
			"The agents, the chat and the drive from construction.live, on a backend that runs on your own computer. Your data sits in a folder on your disk, not in our cloud.",
	},
	{
		icon: KeyRound,
		title: "Your own model providers",
		detail:
			"Add OpenRouter, OpenAI or any OpenAI-compatible service with your own key, or a local model through Ollama or LM Studio. Keys are kept in the macOS keychain.",
	},
	{
		icon: Terminal,
		title: "A sandbox on your computer",
		detail:
			"The agents run code in a workspace folder on your machine instead of a cloud sandbox, so the files they make are files you can open.",
	},
	{
		icon: Globe,
		title: "A browser the agents can use",
		detail:
			"A real browser on your computer for the agents, so they can look something up or work through a website as part of the job.",
	},
	{
		icon: Mic,
		title: "A meeting recorder, no calendar needed",
		detail:
			"Press Record and it captures your microphone and the computer's audio. No bot joins the call, and no calendar has to be connected first.",
	},
	{
		icon: Ruler,
		title: "Drawing Bench takeoff",
		detail:
			"Open a drawing set in the Drawing Bench and do the takeoff with the agent working the sheet alongside you.",
	},
	{
		icon: FileText,
		title: "Documents and Office files",
		detail:
			"Your documents in the drive, with Word and Excel files previewed in the app and opened in Word or Excel when you need to edit them.",
	},
	{
		icon: Share2,
		title: "Share links through Tailscale",
		detail:
			"Share a file with a public link served from your own computer through your own Tailscale. The file does not pass through construction.live.",
	},
	{
		icon: Palette,
		title: "Brand Studio",
		detail:
			"Make the app your own: your theme, your logo and your app name, set up with the Brand Studio agent or by hand.",
	},
];

/* ── Why on your computer ───────────────────────────────────────────────── */
export const WHY_LOCAL: Capability[] = [
	{
		icon: Lock,
		title: "Your data stays on your disk",
		detail:
			"The database, the files and the agents' workspace live on your computer. A prompt goes only to the model provider you added, and with a local model it never leaves the machine at all.",
	},
	{
		icon: KeyRound,
		title: "Your models, your terms",
		detail:
			"You bring the keys, so you choose the provider, the model and the bill. Switch to a better model the day it comes out, or run one on your own hardware.",
	},
	{
		icon: UserX,
		title: "No vendor in the middle",
		detail:
			"No account to create, no bot in your meetings, and share links that run through your own Tailscale rather than through us.",
	},
];

/* ── The ladder ───────────────────────────────────────────────────────────
   Three rungs of the same argument. This is the section that stops /local and
   /hardware selling against each other: they are the same idea in a
   different room, and the reader picks the room. */
export interface Rung {
	icon: LucideIcon;
	name: string;
	scope: string;
	headline: string;
	detail: string;
	cta: { label: string; href: string } | null;
	current?: boolean;
}

export const THE_LADDER: Rung[] = [
	{
		icon: Laptop,
		name: "WorkLive",
		scope: "One person, one computer",
		headline: "Free, on your own computer.",
		detail:
			"The backend, your files and the agents' workspace on your own machine, with the model providers you choose. Best for someone who wants the work done privately, and for anyone who wants to see whether this is real before involving IT.",
		cta: null,
		current: true,
	},
	{
		icon: Users,
		name: "Platform",
		scope: "The team, the shared record",
		headline: "One record the whole job writes to.",
		detail:
			"The field app, email, drawings and approvals feeding one connected project record — the part a single laptop cannot do, because the record has to be shared to be worth anything.",
		cta: { label: "See the platform", href: "/solutions" },
	},
	{
		icon: Server,
		name: "Hardware",
		scope: "The whole office, in your building",
		headline: "The big models, on your own floor.",
		detail:
			"Everything above running on a box in your building on far larger weights than a laptop holds, air-gapped if the work demands it. For public owners, defence and anyone under a residency clause.",
		cta: { label: "See the hardware", href: "/hardware" },
	},
];

/* ── Installing it ───────────────────────────────────────────────────────
   Three steps. The third matters most: WorkLive has no model of its own, and
   someone who skips it will ask an agent a question and get an error back. */
export const INSTALL_STEPS = [
	{
		title: "Open the .dmg",
		detail:
			"It is signed and notarized by Neuratwin Inc., the company behind construction.live, so macOS opens it normally. No Gatekeeper warning to click past.",
	},
	{
		title: "Drag it to Applications",
		detail: "The usual drag across. Then eject the disk image.",
	},
	{
		title: "Add a model provider",
		detail:
			"Open Settings › AI Models and add OpenRouter, an OpenAI-compatible service or a local model in Ollama or LM Studio. Until you do, the agents have no model to call.",
	},
];

/* ── FAQ ────────────────────────────────────────────────────────────────── */
export const LOCAL_FAQ = [
	{
		question: "What is WorkLive?",
		answer:
			"construction.live's AI office running entirely on your own computer: a local backend, a sandbox and a browser for the agents, a meeting recorder, the Drawing Bench, documents and Office file previews, with the model providers you choose.",
	},
	{
		question: "Is it actually free, or free for now?",
		answer:
			"Free. There is no seat, no trial clock and no card. It runs on your machine, so there is nothing for us to meter — which is also why we can leave it free rather than promising to. If you use a paid model provider, you pay that provider directly; a local model costs nothing.",
	},
	{
		question: "What happened to the construction.live desktop app?",
		answer:
			"WorkLive replaces it. It is a new app rather than an update to the old one, so download WorkLive from this page.",
	},
	{
		question: "Does anything leave my computer?",
		answer:
			"Your database, your files and the agents' workspace stay on your disk. Prompts go to the model provider you added and nowhere else; with a local model in Ollama or LM Studio they stay on the machine too. A share link is public on purpose, served from your computer through your own Tailscale.",
	},
	{
		question: "Which models can I use?",
		answer:
			"Any you have access to: OpenRouter, OpenAI or another OpenAI-compatible service with your own key, or a local model through Ollama or LM Studio. The keys are kept in the macOS keychain, not in the app's database.",
	},
	{
		question: "Do I need an account?",
		answer:
			"No. WorkLive sets itself up on first launch and signs you in on its own. There is no construction.live account to create.",
	},
	{
		question: "What kind of machine do I need?",
		answer:
			"A Mac with Apple Silicon. There is no Intel Mac or Linux build.",
	},
	{
		question: "Is there a Windows version?",
		answer:
			"It is coming next. When the Windows build is published, its download button appears on this page. If your office is on PCs, tell us and we will let you know.",
	},
	{
		question: "How is this different from the full platform?",
		answer:
			"Scope, not quality. WorkLive is one person's AI office on one computer. The platform is the shared project record that the field app, your email and your approvals all write into — which by definition cannot live on a single machine.",
	},
	{
		question: "Do I need the hardware box as well?",
		answer:
			"Only if you want the whole office on private AI rather than one person. The box is the same argument at office scale, with much larger models and an air-gapped option. Most companies start here and never need one.",
	},
	{
		question: "Is WorkLive open source?",
		answer:
			"No. Takeoff Beam, our takeoff app, is open source under Apache 2.0. WorkLive is not.",
	},
	{
		question: "Will macOS complain when I open it?",
		answer:
			"No. The app is signed and notarized by Neuratwin Inc., the company behind construction.live, so it opens the normal way. No right-click-to-open, no Gatekeeper override.",
	},
];
