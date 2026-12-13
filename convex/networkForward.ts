/* The server-to-server forward of a /network/request submission to MakeOS,
   as plain functions (no Convex imports) so the exact request and the reading
   of MakeOS's answer can be checked against a local portal on their own.
   convex/network.ts:forwardToMakeos is the only caller.

   Contract: makeos-cloud CONTRACTS.md "Access requests" (branch
   sovereign-access). In short:

     POST <base>/api/v1/access-requests
       X-Network-Form-Token:     MAKEOS_FORM_TOKEN (shared secret, never logged)
       X-Network-Client-IP:      the person's address (MakeOS rate-limits on it
                                 and keeps only an HMAC of it)
       X-Network-Client-Country: optional, 2 letters
       body {name, email, organisation, use, consent, claim_hash, client,
             node, source: "website"}
     → 201 {id, status, poll_after_s} new; 200 the same claim hash again
       (same id); 400/403/413 refused for good; 429/503 later (Retry-After).

   No Origin header: MakeOS refuses browsers on other origins, and a
   server-side fetch sends none. */

export const MAKEOS_DEFAULT_BASE = "https://cloud.dopeoffice.ai";
export const ACCESS_REQUESTS_PATH = "/api/v1/access-requests";
/* The node the request is for. Only one exists; MakeOS answers 400
   unknown_node for any other id. */
export const NODE_ID = "node-1";

const COUNTRY_RE = /^[A-Z]{2}$/;

export interface ForwardRow {
  name: string;
  email: string;
  organisation?: string;
  use?: string;
  consentVersion: string;
  claimHash: string;
}

export interface ForwardInput {
  row: ForwardRow;
  token: string;
  base?: string;
  clientIp?: string;
  clientCountry?: string;
}

/** The URL, headers and JSON body MakeOS expects from the website form. */
export function buildForwardRequest(input: ForwardInput): {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
} {
  const base = (input.base || MAKEOS_DEFAULT_BASE).replace(/\/+$/, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Network-Form-Token": input.token,
  };
  const ip = input.clientIp?.trim();
  if (ip) headers["X-Network-Client-IP"] = ip;
  const country = input.clientCountry?.trim().toUpperCase();
  if (country && COUNTRY_RE.test(country)) headers["X-Network-Client-Country"] = country;

  /* The claim hash, never a secret: this site never had one. */
  const body = {
    name: input.row.name,
    email: input.row.email,
    organisation: input.row.organisation ?? null,
    use: input.row.use ?? null,
    consent: { version: input.row.consentVersion, accepted: true },
    claim_hash: input.row.claimHash,
    client: { app: "WorkLive" },
    node: NODE_ID,
    source: "website",
  };
  return { url: `${base}${ACCESS_REQUESTS_PATH}`, headers, body };
}

export interface ForwardOutcome {
  outcome: "forwarded" | "failed";
  retry: boolean;
  makeosRequestId?: string;
  error?: string;
}

/** MakeOS's answer → what to record. 200 (same claim hash again) and 201
    both mean MakeOS holds the request. */
export function readForwardResponse(status: number, text: string): ForwardOutcome {
  if (status >= 200 && status < 300) {
    let makeosRequestId: string | undefined;
    try {
      const parsed = JSON.parse(text) as { id?: unknown };
      if (typeof parsed.id === "string") makeosRequestId = parsed.id.slice(0, 64);
    } catch {
      /* A 2xx without the id is still accepted; the admin shows it blank. */
    }
    return { outcome: "forwarded", retry: false, makeosRequestId };
  }
  /* Rate limits (429), a closed door or a full queue (503 not_accepting),
     timeouts and server errors pass; any other 4xx (a bad token, an invalid
     body, an unknown node) is refused every time, so retrying only adds
     noise. */
  return {
    outcome: "failed",
    retry: status === 408 || status === 429 || status >= 500,
    error: `HTTP ${status}: ${text.slice(0, 300)}`,
  };
}
