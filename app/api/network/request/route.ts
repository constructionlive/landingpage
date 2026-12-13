import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { isDisposableEmail, isPlausibleEmail } from "@/lib/disposableEmail";
import { clientIp, hashIp } from "@/lib/trialToken";
import { GEO_HEADERS } from "@/lib/consent";
import { CONSENT_VERSION, parseClaimHash } from "@/app/network/request/content";

/* The Sovereign AI Network access form at /network/request.

   Checked like app/api/try/start/route.ts, because this one is also a door to
   something that costs real compute rather than an unread email:

     - honeypot        a hidden field only a bot fills in
     - timing          a form nobody could complete in under two seconds
     - disposable mail an inbox that exists to click links and disappear
     - rate limits     per IP, per address and overall, in convex/network.ts

   The first two answer with the same success shape as a real submission; see
   the note in the /try route for why.

   The client IP (and the country Vercel or Cloudflare reports) go to the
   mutation for the MakeOS forward, which sends them as the
   X-Network-Client-IP / X-Network-Client-Country headers; MakeOS rate-limits
   on the address too. Only its salted hash is stored here. The Convex React provider is
   disabled app-wide, so this posts to Convex server-side over HTTP — the same
   shape as app/api/contact/route.ts. */

function asString(value: unknown, max = 500) {
	return typeof value === "string" ? value.trim().slice(0, max) : "";
}

const MIN_FILL_MS = 2000;

const ACCEPTED = { status: "created" as const };

function clientCountry(request: Request) {
	for (const name of GEO_HEADERS) {
		const value = request.headers.get(name)?.trim().toUpperCase();
		if (value && /^[A-Z]{2}$/.test(value)) return value;
	}
	return undefined;
}

export async function POST(request: Request) {
	const convexUrl = process.env.CONVEX_URL ?? process.env.NEXT_PUBLIC_CONVEX_URL;
	if (!convexUrl) {
		console.error("Network access request received but no Convex URL is configured.");
		return NextResponse.json({ error: "not_configured" }, { status: 503 });
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "invalid_body" }, { status: 400 });
	}

	const payload = body as Record<string, unknown>;

	/* Honeypot. See the note in app/api/contact/route.ts. */
	if (asString(payload.company_website, 200)) {
		return NextResponse.json(ACCEPTED);
	}

	/* Timing. See the note in app/api/try/start/route.ts. */
	const elapsed = typeof payload.elapsedMs === "number" ? payload.elapsedMs : 0;
	if (elapsed < MIN_FILL_MS) {
		return NextResponse.json(ACCEPTED);
	}

	const claimHash = parseClaimHash(asString(payload.claimHash, 100));
	if (!claimHash) {
		return NextResponse.json({ error: "invalid_claim" }, { status: 400 });
	}

	const name = asString(payload.name, 80);
	const email = asString(payload.email, 200);

	if (!name || !email) {
		return NextResponse.json({ error: "missing_fields" }, { status: 400 });
	}
	if (!isPlausibleEmail(email)) {
		return NextResponse.json({ error: "invalid_email" }, { status: 400 });
	}
	if (isDisposableEmail(email)) {
		return NextResponse.json({ error: "disposable_email" }, { status: 400 });
	}
	/* The box has to be ticked, and the version recorded is the one this
	   deployment shows, not whatever the client claims it saw. */
	if (payload.consent !== true) {
		return NextResponse.json({ error: "consent_required" }, { status: 400 });
	}

	const organisation = asString(payload.organisation, 120);
	const use = asString(payload.use, 500);
	const ip = clientIp(request);

	try {
		const convex = new ConvexHttpClient(convexUrl);
		const result = await convex.mutation(api.network.submitNetworkRequest, {
			name,
			email,
			organisation: organisation || undefined,
			use: use || undefined,
			consentVersion: CONSENT_VERSION,
			claimHash,
			ipHash: ip ? hashIp(ip) : undefined,
			clientIp: ip ?? undefined,
			clientCountry: clientCountry(request),
		});

		if (result.status === "rate_limited") {
			return NextResponse.json({ error: "rate_limited" }, { status: 429 });
		}
	} catch (error) {
		console.error("Failed to record network access request", { email, error });
		return NextResponse.json({ error: "submit_failed" }, { status: 500 });
	}

	return NextResponse.json(ACCEPTED);
}
