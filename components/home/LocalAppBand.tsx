"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Laptop, Lock, Wallet } from "lucide-react";
import { localHref, openHref } from "./nav-data";

/* The free apps, placed straight after the tool comparisons.

   That is the point on the page where someone is weighing us against Copilot,
   Claude or Procore — and the strongest answer to "which of these is worth my
   time" is that one of them costs nothing and runs tonight. It catches the
   reader who will never book a call.

   It used to sell the Electron desktop app; WorkLive replaced that on
   2026-12-12, and Takeoff Beam ships beside it on /open. The band links to
   /open (versions, sizes, platforms and the buttons) rather than starting a
   download from here, because this page cannot state any of that.

   No "nothing leaves your machine" claim: WorkLive's files and backend are
   local, but the model can be a cloud provider on the user's own key. */
const POINTS = [
	{ icon: Wallet, label: "Free. No account, no card" },
	{ icon: Lock, label: "Your files stay on your computer" },
	{ icon: Laptop, label: "Takeoff Beam for Mac and Windows, WorkLive for Mac" },
];

export default function LocalAppBand() {
	return (
		<section
			id="local-app"
			className="relative scroll-mt-24 overflow-hidden border-t border-do-border bg-do-bg py-20 md:py-24"
		>
			<div className="do-blueprint-grid pointer-events-none absolute inset-0" />
			<div className="pointer-events-none absolute left-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-do-orange/[0.04] blur-[120px]" />

			<div className="relative z-10 mx-auto max-w-6xl px-6">
				<div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-14">
					<motion.div
						initial={{ opacity: 0, y: 24 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, margin: "-80px" }}
						transition={{ duration: 0.5 }}
					>
						<span className="do-section-label text-do-orange">Free desktop apps</span>
						<h2 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-do-text md:text-3xl lg:text-4xl">
							Or stop comparing and just run it.
						</h2>
						<p className="mt-5 max-w-xl text-[17px] leading-relaxed text-do-text-secondary">
							<strong className="font-semibold text-do-text">WorkLive</strong> is our AI
							office on your own computer: the agents, the drive, a meeting recorder and
							your documents, with the AI models you choose.{" "}
							<strong className="font-semibold text-do-text">Takeoff Beam</strong> opens
							a drawing set and does the takeoff, with an agent that works the sheet.
						</p>

						<ul className="mt-6 space-y-2.5">
							{POINTS.map((point) => (
								<li key={point.label} className="flex items-center gap-2.5">
									<point.icon className="h-4 w-4 shrink-0 text-do-orange" />
									<span className="text-[15px] text-do-text-secondary">
										{point.label}
									</span>
								</li>
							))}
						</ul>

						<div className="mt-8 flex flex-wrap items-center gap-4">
							<Link
								href={openHref}
								className="group inline-flex items-center gap-2.5 rounded-xl bg-do-orange px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-do-orange-dark"
							>
								Get the free apps
								<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
							</Link>
							<Link
								href={localHref}
								className="text-sm font-medium text-do-text-secondary underline-offset-4 hover:text-do-text hover:underline"
							>
								More about WorkLive
							</Link>
						</div>
					</motion.div>

					<motion.div
						initial={{ opacity: 0, y: 24 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, margin: "-80px" }}
						transition={{ duration: 0.5, delay: 0.1 }}
					>
						{/* The same image as the /local hero and the /open card: a real
						    WorkLive window with made-up demo content. It carries its own
						    window frame and shadow, so no border or shadow here. */}
						<Image
							src="/images/open/worklive-agent-workspace.webp"
							alt="WorkLive on a Mac: the AI agent compares three drywall bids in a table and lists the gaps to close, with recent chats on the left and a meeting recording at the top of the window"
							width={1600}
							height={1064}
							sizes="(max-width: 768px) 100vw, 560px"
							loading="lazy"
							className="w-full"
						/>
					</motion.div>
				</div>
			</div>
		</section>
	);
}
