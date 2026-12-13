/* Copy for /network/request, in one place so the page, the route and the
   emails can't drift apart. The statement and the consent line are the owner's
   2026-12-13 wording (plan decisions D1 and D6), without the node's location.

   Changing CONSENT_TEXT means bumping CONSENT_VERSION: the version is what each
   networkRequests row records, and it has to name the words that were ticked. */

export const CONSENT_VERSION = "2026-12-a";

/* The sentence about prompts not being logged is held back until it is
   confirmed that the node keeps no conversation text on disk (owner decision,
   2026-12-13). Add it here, with a new CONSENT_VERSION, once it is. */
export const CONSENT_TEXT =
	"I agree that construction.live and MakeOS store my name, email and organisation to review this request and contact me about it, and record usage counts (time, model, tokens) to run fair limits. Free access is provided as-is, without uptime guarantees, and may be limited or withdrawn for misuse.";

export const STATEMENT =
	"AI is becoming as basic as electricity, and it shouldn't be rented back to you by a handful of companies. The Sovereign AI Network runs open models on hardware we own, and shares them free with the people who build with WorkLive. No ads, no selling your data, no training on your work. Free means no charge, ever — it doesn't mean unlimited: one shared node, fair daily limits, and sometimes a short wait.";

export const FREE_TIER: { value: string; label: string }[] = [
	{ value: "2", label: "requests at a time" },
	{ value: "20M", label: "tokens a day" },
	{ value: "Qwen4 + Inkling", label: "chat models" },
];

export const FREE_TIER_NOTE =
	"One shared node, so a reply sometimes waits a moment for its turn.";

/* What WorkLive puts in ?c=: the SHA-256 (hex) of a secret it keeps in the
   keychain. The page only checks the shape; MakeOS is what ties it to a key. */
export const CLAIM_HASH_RE = /^[0-9a-f]{64}$/;

export function parseClaimHash(value: string | string[] | undefined | null) {
	const raw = (Array.isArray(value) ? value[0] : value)?.trim().toLowerCase() ?? "";
	return CLAIM_HASH_RE.test(raw) ? raw : null;
}
