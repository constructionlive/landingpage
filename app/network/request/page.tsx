import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import SiteNav from "@/components/home/SiteNav";
import SiteFooter from "@/components/home/SiteFooter";
import { absoluteUrl } from "@/lib/site";
import NetworkRequestForm from "./request-form";
import { FREE_TIER, FREE_TIER_NOTE, STATEMENT, parseClaimHash } from "./content";

/* The Sovereign AI Network access form. WorkLive opens this page with
   ?c=<sha256 of a claim secret it keeps>; the form sends that hash along, and
   MakeOS later hands the API key to whoever holds the secret, which is only
   that copy of WorkLive. Without a valid ?c= there is nothing to tie a request
   to, so the page points to WorkLive instead of showing a form.

   Server component so the statement ships in the HTML; the form is the only
   client part. Shaped like /contact: same nav, grid, hero and form card.

   Not in the sitemap and not indexed: it only works when opened from the app. */

export const metadata: Metadata = {
	title: "Sovereign AI Network: free AI for life | construction.live",
	description:
		"Request free access to the Sovereign AI Network from WorkLive: open models on hardware we own, shared free with the people who build with WorkLive.",
	alternates: { canonical: absoluteUrl("/network/request") },
	robots: { index: false, follow: true },
};

export default async function NetworkRequestPage({
	searchParams,
}: {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
	const params = await searchParams;
	const claimHash = parseClaimHash(params.c);

	return (
		<main className="min-h-screen bg-do-bg">
			<SiteNav />

			{/* Hero and form share one background layer, as on /contact. */}
			<div className="relative overflow-hidden">
				<div className="absolute inset-0 do-blueprint-grid pointer-events-none" />
				<div className="absolute top-[22rem] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-do-orange/[0.04] rounded-full blur-[150px] pointer-events-none" />

				<section className="relative pt-20 pb-8">
					<div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
						<span className="do-section-label text-do-orange">Sovereign AI Network</span>
						<p className="mt-4 inline-flex items-center gap-2 rounded-full border border-do-border bg-do-bg-card/60 px-3 py-1 text-xs font-medium text-do-text-secondary">
							<span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />
							1 node live
						</p>
						<h1 className="text-3xl md:text-4xl font-bold text-do-text mt-4 tracking-tight">
							Free AI for life.
						</h1>
						<p className="mt-5 text-base md:text-lg text-do-text-secondary leading-relaxed">
							{STATEMENT}
						</p>
					</div>
				</section>

				{/* What the free tier is, said before the form rather than after it. */}
				<section className="relative pb-8">
					<div className="relative z-10 max-w-3xl mx-auto px-6">
						<p className="text-sm font-medium text-do-text mb-3">The free tier includes</p>
						<div className="grid gap-4 sm:grid-cols-3">
							{FREE_TIER.map((item) => (
								<div
									className="rounded-lg border border-do-border bg-do-bg-card/80 p-4"
									key={item.label}
								>
									<p className="text-2xl font-semibold text-do-text">{item.value}</p>
									<p className="mt-1 text-sm text-do-text-secondary">{item.label}</p>
								</div>
							))}
						</div>
						<p className="mt-3 text-sm text-do-text-muted">{FREE_TIER_NOTE}</p>
					</div>
				</section>

				<section id="request" className="relative pb-20 scroll-mt-24">
					<div className="relative z-10 max-w-3xl mx-auto px-6">
						<div className="rounded-3xl border border-do-orange/20 bg-do-bg-card/80 backdrop-blur-xl p-7 md:p-10">
							{claimHash ? (
								<>
									<h2 className="text-xl font-bold text-do-text">Request access</h2>
									<p className="mt-1.5 mb-7 text-sm text-do-text-secondary leading-relaxed">
										Each request is reviewed by hand. When yours is approved, WorkLive
										connects by itself: no key to copy.
									</p>
									<NetworkRequestForm claimHash={claimHash} />
								</>
							) : (
								<div className="text-center py-4">
									<h2 className="text-2xl font-bold text-do-text">
										Request access from inside WorkLive
									</h2>
									<p className="mt-3 text-base text-do-text-secondary max-w-lg mx-auto leading-relaxed">
										Access is tied to your copy of WorkLive, so the request has to start
										there: open WorkLive and choose Request access under Sovereign AI
										Network. When it&apos;s approved, WorkLive connects by itself.
									</p>
									<Link
										href="/local"
										className="group mt-7 inline-flex items-center gap-2 px-7 py-3 text-sm font-medium text-white bg-do-orange hover:bg-do-orange-dark rounded-xl transition-all shadow-[0_0_30px_rgba(249,115,22,0.25)] hover:shadow-[0_0_45px_rgba(249,115,22,0.45)]"
									>
										<Download className="h-4 w-4" />
										Download WorkLive
										<ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
									</Link>
									<p className="mt-4 text-xs text-do-text-muted">Free. Mac now, Windows next.</p>
								</div>
							)}
						</div>
					</div>
				</section>
			</div>

			<SiteFooter />
		</main>
	);
}
