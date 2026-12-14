"use client";

import SiteNav from "@components/home/SiteNav";
import EngineeringHome from "@components/home/EngineeringHome";
import SiteFooter from "@components/home/SiteFooter";

/* /engineering stays in the dark theme so the hero's wireframe panel sits on
   the same navy as the rest of the page, as it did when this was the
   homepage. Other pages keep the visitor's theme choice. */
export default function EngineeringContent() {
	return (
		<main className="dark min-h-screen bg-do-bg">
			<SiteNav />
			<EngineeringHome />
			<SiteFooter />
		</main>
	);
}
