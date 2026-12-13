"use client";

import { useRef, useState, FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { EVENTS, track } from "@/lib/analytics";
import { isDisposableEmail, isPlausibleEmail } from "@/lib/disposableEmail";
import { CONSENT_TEXT } from "./content";

/* The form half of /network/request. Rendered only when the page has a valid
   ?c= from WorkLive; page.tsx shows the "open WorkLive" card otherwise.

   Changing a field here means changing the validator in
   app/api/network/request/route.ts, the args in convex/network.ts, the
   networkRequests table in convex/schema.ts and BOTH emails in
   convex/emails.ts. */

type Answers = {
	name: string;
	email: string;
	organisation: string;
	use: string;
};

const EMPTY: Answers = { name: "", email: "", organisation: "", use: "" };

const USE_MAX = 500;

type Status = "idle" | "submitting" | "done" | "error";
type ErrorKind = "disposable" | "rate_limited" | "invalid_claim" | "generic";

const INPUT =
	"w-full px-4 py-3 rounded-xl border border-do-border bg-do-bg/60 text-do-text placeholder:text-do-text-muted text-sm focus:outline-none focus:border-do-orange/40 focus:ring-1 focus:ring-do-orange/40 transition-colors";

function TextField({
	label,
	type = "text",
	value,
	onChange,
	placeholder,
	autoComplete,
	optional = false,
}: {
	label: string;
	type?: string;
	value: string;
	onChange: (next: string) => void;
	placeholder?: string;
	autoComplete?: string;
	optional?: boolean;
}) {
	return (
		<label className="block">
			<span className="block text-sm font-medium text-do-text mb-2">
				{label}
				{optional && <span className="text-do-text-muted font-normal"> (optional)</span>}
			</span>
			<input
				type={type}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				autoComplete={autoComplete}
				required={!optional}
				className={INPUT}
			/>
		</label>
	);
}

export default function NetworkRequestForm({ claimHash }: { claimHash: string }) {
	const [answers, setAnswers] = useState<Answers>(EMPTY);
	const [consent, setConsent] = useState(false);
	/* Hidden from people, visible to bots. See the honeypot note in the route. */
	const [honeypot, setHoneypot] = useState("");
	const [status, setStatus] = useState<Status>("idle");
	const [errorKind, setErrorKind] = useState<ErrorKind>("generic");
	/* See app/try/page.tsx: the route drops anything filled in faster than a
	   person could type it. */
	const mountedAt = useRef(Date.now());

	const set = <K extends keyof Answers>(key: K, value: Answers[K]) =>
		setAnswers((prev) => ({ ...prev, [key]: value }));

	const ready = answers.name.trim() !== "" && isPlausibleEmail(answers.email) && consent;

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		if (status === "submitting" || !ready) return;

		if (isDisposableEmail(answers.email)) {
			setErrorKind("disposable");
			setStatus("error");
			return;
		}

		setStatus("submitting");
		try {
			const response = await fetch("/api/network/request", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...answers,
					consent,
					claimHash,
					company_website: honeypot,
					elapsedMs: Date.now() - mountedAt.current,
				}),
			});

			if (!response.ok) {
				const result = (await response.json().catch(() => ({}))) as { error?: string };
				setErrorKind(
					result.error === "disposable_email"
						? "disposable"
						: result.error === "invalid_claim"
							? "invalid_claim"
							: response.status === 429
								? "rate_limited"
								: "generic",
				);
				throw new Error(result.error ?? "submit_failed");
			}

			track(EVENTS.NETWORK_REQUESTED, { withOrganisation: answers.organisation.trim() !== "" });
			setStatus("done");
		} catch {
			track(EVENTS.NETWORK_REQUEST_FAILED);
			setStatus("error");
		}
	}

	if (status === "done") {
		return (
			<div className="text-center py-6">
				<div className="h-14 w-14 rounded-2xl bg-do-orange/10 border border-do-orange/20 flex items-center justify-center mx-auto mb-5">
					<CheckCircle2 className="h-7 w-7 text-do-orange" />
				</div>
				<h2 className="text-2xl md:text-3xl font-bold text-do-text mb-3">
					Request sent. We&apos;ll connect WorkLive automatically when it&apos;s approved.
				</h2>
				<p className="text-base text-do-text-secondary max-w-lg mx-auto leading-relaxed">
					Each request is reviewed by hand. There is no key to copy and nothing else to
					fill in: keep WorkLive installed and it picks up the connection by itself. You
					can close this tab and go back to WorkLive.
				</p>
				<p className="mt-4 text-sm text-do-text-muted">
					A confirmation is on its way to {answers.email.trim() || "your inbox"}.
				</p>
			</div>
		);
	}

	return (
		<form onSubmit={onSubmit} className="space-y-6">
			<div className="grid sm:grid-cols-2 gap-5">
				<TextField
					label="Your name"
					value={answers.name}
					onChange={(v) => set("name", v)}
					placeholder="Jordan Reyes"
					autoComplete="name"
				/>
				<TextField
					label="Your email"
					type="email"
					value={answers.email}
					onChange={(v) => set("email", v)}
					placeholder="you@company.com"
					autoComplete="email"
				/>
			</div>

			<TextField
				label="Organisation"
				value={answers.organisation}
				onChange={(v) => set("organisation", v)}
				placeholder="Reyes Electric"
				autoComplete="organization"
				optional
			/>

			<label className="block">
				<span className="block text-sm font-medium text-do-text mb-2">
					What will you use it for?
					<span className="text-do-text-muted font-normal"> (optional)</span>
				</span>
				<textarea
					value={answers.use}
					onChange={(e) => set("use", e.target.value.slice(0, USE_MAX))}
					placeholder="Takeoffs from drawings, daily reports, reading specs..."
					rows={3}
					maxLength={USE_MAX}
					className={`${INPUT} leading-relaxed resize-y`}
				/>
			</label>

			<label className="flex items-start gap-3 cursor-pointer">
				<input
					type="checkbox"
					checked={consent}
					onChange={(e) => setConsent(e.target.checked)}
					required
					className="mt-0.5 h-4 w-4 shrink-0 rounded border-do-border accent-[#f97316]"
				/>
				<span className="text-xs text-do-text-secondary leading-relaxed">
					{CONSENT_TEXT} See our{" "}
					<Link
						href="/privacy"
						target="_blank"
						className="underline underline-offset-2 hover:text-do-text"
					>
						privacy policy
					</Link>
					.
				</span>
			</label>

			{/* Honeypot. Off-screen rather than display:none, which some bots
			    know to skip, and never announced or tabbed into. */}
			<div aria-hidden="true" className="absolute left-[-9999px] top-auto">
				<label htmlFor="company_website">Company website (leave this empty)</label>
				<input
					id="company_website"
					name="company_website"
					type="text"
					tabIndex={-1}
					autoComplete="off"
					value={honeypot}
					onChange={(e) => setHoneypot(e.target.value)}
				/>
			</div>

			{status === "error" && (
				<p className="text-sm text-red-500">
					{errorKind === "disposable" ? (
						<>
							That looks like a temporary inbox. Use an address you&apos;ll still have
							next week: it&apos;s where we&apos;ll reach you about this request.
						</>
					) : errorKind === "rate_limited" ? (
						<>That&apos;s a few tries in a row. Give it an hour and try again.</>
					) : errorKind === "invalid_claim" ? (
						<>
							This link didn&apos;t come through whole. Open it again from WorkLive
							(Settings › AI Models › Request access).
						</>
					) : (
						<>
							That didn&apos;t go through. Try again, or{" "}
							<Link className="underline" href="/contact">
								send us a message
							</Link>
							.
						</>
					)}
				</p>
			)}

			<div className="flex items-center justify-end gap-4 pt-6 border-t border-do-border">
				<button
					type="submit"
					disabled={status === "submitting" || !ready}
					className="group inline-flex items-center gap-2 px-7 py-3 text-sm font-medium text-white bg-do-orange hover:bg-do-orange-dark rounded-xl transition-all shadow-[0_0_30px_rgba(249,115,22,0.25)] hover:shadow-[0_0_45px_rgba(249,115,22,0.45)] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
				>
					{status === "submitting" ? "Sending..." : "Request access"}
					<ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
				</button>
			</div>
		</form>
	);
}
