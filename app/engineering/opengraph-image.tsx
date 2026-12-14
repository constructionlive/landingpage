import { ImageResponse } from "next/og";

/* The social card for /engineering, the AI engineering offer for construction
   tech companies. It was the site-wide card while that offer was the homepage;
   app/opengraph-image.tsx is the contractor product card again. Next picks
   this file up by convention for /engineering only.

   Rendered by satori, not a browser: flexbox only, no CSS variables, and any
   div with more than one child needs an explicit display:flex. Tailwind class
   names do nothing here, so the brand tokens are inlined as literals. */

export const alt =
	"construction.live: AI engineering for construction tech. Ship AI features contractors trust.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Mirrors the dark theme in globals.css. */
const BG = "#0a0e1a";
const ORANGE = "#f97316";
const TEXT = "#e2e8f0";
const TEXT_SECONDARY = "#8892a4";
const BORDER = "#1e293b";

export default function OpengraphImage() {
	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					background: BG,
					/* Stands in for the blueprint grid. A real grid needs repeating
					   backgrounds, which satori renders inconsistently. */
					backgroundImage: `radial-gradient(1000px 600px at 78% 12%, rgba(249,115,22,0.18), transparent 60%)`,
					padding: "72px 80px",
					fontFamily: "sans-serif",
				}}
			>
				{/* Wordmark */}
				<div style={{ display: "flex", alignItems: "center" }}>
					{/* Same geometry as components/BrandMark.tsx — keep the two in sync.
					    Absolute coordinates, no <g transform>: satori applies its own
					    layout pass to SVG children and a translated group lands off
					    centre. */}
					<svg width="58" height="58" viewBox="0 0 280 280" fill="none" stroke={ORANGE}>
						<path d="M230.1,203.1 A110,110 0 1 1 230.1,76.9" strokeWidth={34} />
						<path d="M179.9,187.5 A62,62 0 1 1 179.9,92.5" strokeWidth={30} />
						<path
							d="M110,140 A30,30 0 1,1 170,140 A30,30 0 1,1 110,140 Z"
							fill={ORANGE}
							stroke="none"
						/>
					</svg>
					{/* The mark is the word's c, so the text starts at "onstruction" —
					    written out rather than sliced off SITE_NAME, which stays the whole
					    name everywhere it is read aloud (alt text, metadata, schema). The
					    72/34 icon-plus-label pairing is gone: the mark is now sized off the
					    cap height and the negative margin closes the viewBox's own padding,
					    so the two shapes touch the way they do in public/logo.svg. */}
					<span
						style={{
							marginLeft: -2,
							fontSize: 44,
							fontWeight: 700,
							color: TEXT,
							letterSpacing: "-0.02em",
						}}
					>
						onstruction<span style={{ color: ORANGE }}>.live</span>
					</span>
				</div>

				{/* Headline */}
				<div style={{ display: "flex", flexDirection: "column" }}>
					<div
						style={{
							fontSize: 20,
							fontWeight: 600,
							color: ORANGE,
							letterSpacing: "0.16em",
							textTransform: "uppercase",
						}}
					>
						AI engineering for construction tech
					</div>
					{/* Two lines, orange then white: the <h1> in
					    components/home/EngineeringHome.tsx split in two (the h1 on /engineering). Sized so each
					    line clears 1040px without wrapping. Re-check this if the copy
					    changes. */}
					<div
						style={{
							marginTop: 24,
							fontSize: 66,
							fontWeight: 700,
							color: ORANGE,
							lineHeight: 1.1,
							letterSpacing: "-0.03em",
							maxWidth: 1040,
						}}
					>
						Ship AI features
					</div>
					<div
						style={{
							marginTop: 12,
							fontSize: 50,
							fontWeight: 700,
							color: TEXT,
							lineHeight: 1.15,
							letterSpacing: "-0.02em",
							maxWidth: 1040,
						}}
					>
						contractors trust.
					</div>
				</div>

				{/* Footer strip */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						borderTop: `1px solid ${BORDER}`,
						paddingTop: 28,
						fontSize: 24,
						color: TEXT_SECONDARY,
					}}
				>
					Harness, memory, cost and review layers for takeoffs, estimates and
					contract review.
				</div>
			</div>
		),
		size,
	);
}
