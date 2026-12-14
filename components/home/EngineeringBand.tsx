import Link from "next/link";
import { ArrowRight, Cpu } from "lucide-react";
import { aiEngineering } from "./nav-data";

/* The homepage's pointer to /engineering, the AI engineering offer for
   construction tech companies. One quiet strip near the end of the page:
   contractors can scroll past it, and the software company that landed here
   by mistake finds the page that is for them. */
export default function EngineeringBand() {
	return (
		<section className="border-t border-do-border bg-do-bg py-12 md:py-14">
			<div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between">
				<div className="flex items-start gap-4">
					<span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-do-orange/15 bg-do-orange/[0.08]">
						<Cpu className="h-5 w-5 text-do-orange" />
					</span>
					<div>
						<p className="do-section-label text-do-text-muted">For construction tech companies</p>
						<p className="mt-2 max-w-2xl text-lg font-semibold leading-snug text-do-text">
							Building AI into your own construction software?
						</p>
						<p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-do-text-secondary">
							Our engineers build the harness, memory, cost and review layers that
							take AI features from demo to production, inside your product.
						</p>
					</div>
				</div>
				<Link
					href={aiEngineering.href}
					className="group inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-do-border px-5 py-3 text-sm font-medium text-do-text transition-colors hover:border-do-border-accent md:self-center"
				>
					See AI Engineering
					<ArrowRight className="h-3.5 w-3.5 text-do-orange transition-transform group-hover:translate-x-0.5" />
				</Link>
			</div>
		</section>
	);
}
