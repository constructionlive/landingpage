import { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { getPublishedPosts, getLandingPages } from "@/lib/convexServer";
import { ALL_ARTICLES } from "@/lib/articles";

/* Static routes. Deliberately excludes /signin, /admin, /blog/new and the post
   editors: those are internal, and robots.ts disallows them.

   `lastModified` is omitted on purpose. It used to be `new Date()` on every
   entry, which told Google all nine pages changed today on every single crawl.
   A freshness signal that is always true is one Google learns to ignore, and
   no signal is better than a false one. Blog posts below carry a real date. */
const staticRoutes: MetadataRoute.Sitemap = [
	{ url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
	{ url: absoluteUrl("/solutions"), changeFrequency: "weekly", priority: 0.9 },
	{ url: absoluteUrl("/hardware"), changeFrequency: "monthly", priority: 0.9 },
	/* WorkLive, the free desktop app (the URL predates the name). High priority
	   because it is the lowest-friction way into the product. */
	{ url: absoluteUrl("/local"), changeFrequency: "weekly", priority: 0.9 },
	/* The Open Construction project: the free desktop apps and their downloads,
	   including Takeoff Beam for Windows and Mac and WorkLive for Mac. */
	{ url: absoluteUrl("/open"), changeFrequency: "weekly", priority: 0.9 },
	/* AI engineering for construction tech companies (the homepage from
	   2026-10-14 to 2026-12-14). */
	{ url: absoluteUrl("/engineering"), changeFrequency: "monthly", priority: 0.8 },
	/* Halo, the agents-as-a-racing-team side project. */
	{ url: absoluteUrl("/halo"), changeFrequency: "monthly", priority: 0.6 },
	{ url: absoluteUrl("/pricing"), changeFrequency: "monthly", priority: 0.9 },
	{ url: absoluteUrl("/book"), changeFrequency: "monthly", priority: 0.9 },
	/* The self-serve signup. Same priority as /book: it is the other door in. */
	{ url: absoluteUrl("/try"), changeFrequency: "monthly", priority: 0.9 },
	{ url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.8 },
	{ url: absoluteUrl("/faqs"), changeFrequency: "monthly", priority: 0.8 },
	{ url: absoluteUrl("/security"), changeFrequency: "monthly", priority: 0.7 },
	{ url: absoluteUrl("/blog"), changeFrequency: "weekly", priority: 0.7 },
	{ url: absoluteUrl("/resources"), changeFrequency: "monthly", priority: 0.8 },
	/* The index a "construction AI comparison" search should land on, so it
	   outranks the individual comparisons rather than competing with them. */
	{ url: absoluteUrl("/compare"), changeFrequency: "monthly", priority: 0.8 },
	{ url: absoluteUrl("/newsletter"), changeFrequency: "monthly", priority: 0.7 },
	{ url: absoluteUrl("/contact"), changeFrequency: "monthly", priority: 0.7 },
	{ url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.4 },
	{ url: absoluteUrl("/data-deletion-request"), changeFrequency: "yearly", priority: 0.3 },
];

/* The long-form articles under /resources and /compare. Read from the same
   list the pages render, so publishing one is a single edit rather than a file
   here that someone remembers to update. These carry a real lastModified,
   because unlike the static routes above there is a date that means something. */
const articleRoutes: MetadataRoute.Sitemap = ALL_ARTICLES.map((article) => ({
	url: absoluteUrl(article.href),
	lastModified: new Date(article.updated),
	changeFrequency: "monthly" as const,
	priority: 0.8,
}));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	let postRoutes: MetadataRoute.Sitemap = [];

	/* A Convex outage shouldn't take the whole sitemap down with it. Serving
	   the static routes alone beats serving a 500 that Google retries. */
	try {
		const posts = await getPublishedPosts();
		postRoutes = posts
			.filter((post) => !post.noIndex)
			/* A post that sets its own canonical is pointing somewhere else, so
			   listing our URL would contradict it. */
			.filter((post) => !post.canonicalUrl)
			.map((post) => ({
				url: absoluteUrl(`/blog/${post.slug}`),
				lastModified: new Date(post.updatedAt),
				changeFrequency: "monthly" as const,
				priority: 0.6,
			}));
	} catch (error) {
		console.error("sitemap: could not load blog posts", error);
	}

	/* Agent-authored landing pages, so a page created through the API is
	   discoverable without anyone remembering to edit this file. Same two
	   exclusions as posts: a page that opted out of indexing, and one pointing
	   its canonical elsewhere. */
	let landingRoutes: MetadataRoute.Sitemap = [];
	try {
		const pages = await getLandingPages();
		landingRoutes = pages
			.filter((page) => !page.noIndex)
			.filter((page) => !page.canonicalUrl)
			.map((page) => ({
				url: absoluteUrl(`/for/${page.slug}`),
				lastModified: new Date(page.updatedAt),
				changeFrequency: "monthly" as const,
				priority: 0.8,
			}));
	} catch (error) {
		console.error("sitemap: could not load landing pages", error);
	}

	return [...staticRoutes, ...articleRoutes, ...postRoutes, ...landingRoutes];
}
