import type { Metadata } from "next";
import EngineeringContent from "./engineering-content";
import { absoluteUrl } from "@/lib/site";

/* AI engineering for construction tech companies. This was the homepage from
   2026-10-14 to 2026-12-14; the homepage went back to the contractor product
   and the engineering offer moved here, unchanged. Its own title, description
   and social card (./opengraph-image.tsx), so a link to it is not sold as
   the contractor product. */

const TITLE = "AI Engineering for Construction Tech Companies | construction.live";
const DESCRIPTION =
	"A specialist AI engineering team for construction tech companies. We build the harness, memory, cost and review layers that take AI features from demo to production: drawing takeoffs, estimates, contract review and field data.";

export const metadata: Metadata = {
	title: TITLE,
	description: DESCRIPTION,
	alternates: { canonical: absoluteUrl("/engineering") },
	openGraph: {
		title: "construction.live: AI engineering for construction tech. Ship AI features contractors trust.",
		description: DESCRIPTION,
		url: absoluteUrl("/engineering"),
		type: "website",
	},
};

export default function EngineeringPage() {
	return <EngineeringContent />;
}
