import { ConvexError, v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./functions";
import { internal } from "./_generated/api";
import { consume, sweepExpired } from "./trial";

/* The Sovereign AI Network access form at /network/request.

   WorkLive opens the page with ?c=<sha256 of a claim secret it keeps>. This
   site does three things with a submission, and approval is none of them:

     1. writes the row (networkRequests),
     2. mails the owner and the requester (emails.sendNetworkRequestEmails),
     3. forwards it server-to-server to MakeOS, which owns approval and mints
        the API key. WorkLive then polls MakeOS with the secret by itself.

   The mail goes out whether or not the forward works, and the forward retries
   on its own, so neither a Resend outage nor a MakeOS restart loses a request.

   The Resend key and the MakeOS form token are Convex env vars only
   (RESEND_API_KEY, MAKEOS_FORM_TOKEN). Neither reaches WorkLive or git.

   Adding a field means touching this file, the networkRequests table in
   convex/schema.ts, the validator in app/api/network/request/route.ts, the
   form in app/network/request/ and BOTH emails in convex/emails.ts. */

const MAKEOS_DEFAULT_BASE = "https://cloud.dopeoffice.ai";
const ACCESS_REQUESTS_PATH = "/api/v1/access-requests";
/* The node the request is for. Only one exists; WorkLive's manifest uses the
   same id. */
const NODE_ID = "toronto-1";

const CLAIM_HASH_RE = /^[0-9a-f]{64}$/;

/* Five tries over about two and a half hours: long enough to ride out a MakeOS
   deploy or a tunnel blip, short enough that a dead endpoint shows up as
   "failed" in the admin the same afternoon. */
const RETRY_DELAYS_MS = [60_000, 5 * 60_000, 30 * 60_000, 2 * 60 * 60_000];
const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
const FORWARD_TIMEOUT_MS = 15_000;

/* Same budgets as the plan's MakeOS limits (3 an hour, 10 a day per IP), so
   this form never lets through what MakeOS would refuse anyway. The email
   budget is what stops the form being used to mail-bomb a stranger with our
   confirmation; the global one caps what a script rotating IPs and addresses
   can cost us in mail. */
const LIMITS = {
  ipHourly: { limit: 3, windowMs: 60 * 60 * 1000 },
  ipDaily: { limit: 10, windowMs: 24 * 60 * 60 * 1000 },
  emailHourly: { limit: 3, windowMs: 60 * 60 * 1000 },
  emailDaily: { limit: 5, windowMs: 24 * 60 * 60 * 1000 },
  globalDaily: { limit: 300, windowMs: 24 * 60 * 60 * 1000 },
} as const;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function requireAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new ConvexError("Not authenticated.");
  }

  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q: any) => q.eq("userId", userId))
    .unique();

  if (profile?.role !== "admin") {
    throw new ConvexError("Admin access required.");
  }
}

export const submitNetworkRequest = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    organisation: v.optional(v.string()),
    use: v.optional(v.string()),
    consentVersion: v.string(),
    claimHash: v.string(),
    ipHash: v.optional(v.string()),
    /* Passed through to the forward, which is the only place it is allowed to
       appear. Never written to the row. */
    clientIp: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const email = args.email.trim();
    const organisation = args.organisation?.trim() || undefined;
    const use = args.use?.trim() || undefined;
    const claimHash = args.claimHash.trim().toLowerCase();

    if (!name || !email) {
      throw new ConvexError("Name and email are required.");
    }
    if (!CLAIM_HASH_RE.test(claimHash)) {
      throw new ConvexError("Invalid claim.");
    }

    const normalizedEmail = normalizeEmail(email);

    /* Every budget is consumed before the check, as in trial.startTrial, so one
       blocked limit doesn't leave the others un-incremented. */
    const allowed = [
      args.ipHash
        ? await consume(ctx, `network-ip:${args.ipHash}`, LIMITS.ipHourly.limit, LIMITS.ipHourly.windowMs)
        : true,
      args.ipHash
        ? await consume(ctx, `network-ip:${args.ipHash}`, LIMITS.ipDaily.limit, LIMITS.ipDaily.windowMs)
        : true,
      await consume(
        ctx,
        `network-email:${normalizedEmail}`,
        LIMITS.emailHourly.limit,
        LIMITS.emailHourly.windowMs,
      ),
      await consume(
        ctx,
        `network-email:${normalizedEmail}`,
        LIMITS.emailDaily.limit,
        LIMITS.emailDaily.windowMs,
      ),
      await consume(ctx, "network-global", LIMITS.globalDaily.limit, LIMITS.globalDaily.windowMs),
    ];
    await sweepExpired(ctx);

    if (allowed.some((ok) => !ok)) {
      return { status: "rate_limited" as const };
    }

    /* One claim, one request. A second submit with the same hash is a double
       click or a reload of the success page, not a new person, so it answers
       the same and sends nothing twice. */
    const existing = await ctx.db
      .query("networkRequests")
      .withIndex("by_claimHash", (q: any) => q.eq("claimHash", claimHash))
      .first();
    if (existing) {
      return { status: "created" as const };
    }

    const now = Date.now();
    const requestId = await ctx.db.insert("networkRequests", {
      name,
      email,
      normalizedEmail,
      organisation,
      use,
      consentVersion: args.consentVersion,
      claimHash,
      ipHash: args.ipHash,
      forwardStatus: "pending",
      forwardAttempts: 0,
      createdAt: now,
      updatedAt: now,
    });

    /* Both scheduled rather than awaited: an outage on either side must not
       cost us the request we just wrote down. */
    await ctx.scheduler.runAfter(0, internal.emails.sendNetworkRequestEmails, {
      name,
      email,
      organisation,
      use,
    });
    await ctx.scheduler.runAfter(0, internal.network.forwardToMakeos, {
      requestId,
      clientIp: args.clientIp,
    });

    return { status: "created" as const };
  },
});

/* ── Forward to MakeOS ──────────────────────────────────────────────────── */

export const getForForward = internalQuery({
  args: { requestId: v.id("networkRequests") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.requestId);
  },
});

/* Internal: only this file schedules it, so nobody outside can make the site
   post to MakeOS with its token. */
export const forwardToMakeos = internalAction({
  args: {
    requestId: v.id("networkRequests"),
    clientIp: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const row = await ctx.runQuery(internal.network.getForForward, {
      requestId: args.requestId,
    });
    if (!row || row.forwardStatus === "forwarded") return;

    const token = process.env.MAKEOS_FORM_TOKEN;
    if (!token) {
      /* Not retried: no amount of waiting sets an env var. Once it is set,
         `npx convex run network:requeueFailed` sends these again. */
      console.warn("MAKEOS_FORM_TOKEN is missing; network request not forwarded.");
      await ctx.runMutation(internal.network.recordForward, {
        requestId: args.requestId,
        outcome: "failed",
        error: "MAKEOS_FORM_TOKEN is not set",
        retry: false,
      });
      return;
    }

    const base = (process.env.MAKEOS_BASE_URL ?? MAKEOS_DEFAULT_BASE).replace(/\/+$/, "");
    /* The claim hash, never a secret: this site never had one. */
    const body = {
      name: row.name,
      email: row.email,
      organisation: row.organisation ?? null,
      use: row.use ?? null,
      consent: { version: row.consentVersion, accepted: true },
      claim_hash: row.claimHash,
      client: { app: "WorkLive" },
      node: NODE_ID,
      source: "website",
      client_ip: args.clientIp ?? null,
    };

    let outcome: "forwarded" | "failed" = "failed";
    let error: string | undefined;
    let retry = false;
    let makeosRequestId: string | undefined;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FORWARD_TIMEOUT_MS);
    try {
      const response = await fetch(`${base}${ACCESS_REQUESTS_PATH}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Network-Form-Token": token,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await response.text().catch(() => "");

      if (response.ok) {
        outcome = "forwarded";
        try {
          const parsed = JSON.parse(text) as { id?: unknown };
          if (typeof parsed.id === "string") makeosRequestId = parsed.id.slice(0, 64);
        } catch {
          /* A 2xx without the id is still accepted; the admin shows it blank. */
        }
      } else if (response.status === 409) {
        /* MakeOS already holds this claim hash: an earlier try landed and its
           answer was lost. That is the outcome we wanted. */
        outcome = "forwarded";
      } else {
        error = `HTTP ${response.status}: ${text.slice(0, 300)}`;
        /* Rate limits, timeouts and server errors pass; any other 4xx is a
           request MakeOS will refuse every time, so retrying only adds noise. */
        retry = response.status === 408 || response.status === 429 || response.status >= 500;
      }
    } catch (caught) {
      error = caught instanceof Error ? `${caught.name}: ${caught.message}` : String(caught);
      retry = true;
    } finally {
      clearTimeout(timer);
    }

    if (outcome === "failed") {
      console.error("Failed to forward network request to MakeOS", {
        requestId: args.requestId,
        error,
      });
    }

    await ctx.runMutation(internal.network.recordForward, {
      requestId: args.requestId,
      outcome,
      error,
      makeosRequestId,
      retry,
      clientIp: args.clientIp,
    });
  },
});

export const recordForward = internalMutation({
  args: {
    requestId: v.id("networkRequests"),
    outcome: v.union(v.literal("forwarded"), v.literal("failed")),
    error: v.optional(v.string()),
    makeosRequestId: v.optional(v.string()),
    retry: v.boolean(),
    /* Only so a retry can carry it on; not stored. */
    clientIp: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const row = await ctx.db.get(args.requestId);
    if (!row) return;

    const now = Date.now();
    const attempts = row.forwardAttempts + 1;

    if (args.outcome === "forwarded") {
      await ctx.db.patch(args.requestId, {
        forwardStatus: "forwarded",
        forwardAttempts: attempts,
        forwardedAt: now,
        forwardError: undefined,
        makeosRequestId: args.makeosRequestId,
        updatedAt: now,
      });
      return;
    }

    const willRetry = args.retry && attempts < MAX_ATTEMPTS;
    /* "pending" while a retry is queued, so the admin can tell "still trying"
       from "gave up". */
    await ctx.db.patch(args.requestId, {
      forwardStatus: willRetry ? "pending" : "failed",
      forwardAttempts: attempts,
      forwardError: args.error,
      updatedAt: now,
    });

    if (willRetry) {
      await ctx.scheduler.runAfter(
        RETRY_DELAYS_MS[attempts - 1] ?? RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1],
        internal.network.forwardToMakeos,
        { requestId: args.requestId, clientIp: args.clientIp },
      );
    }
  },
});

/* For after a fix: a token set late, a MakeOS outage that outlasted the
   retries. Run from the Convex dashboard or `npx convex run
   network:requeueFailed`. The client IP was never stored, so these go without
   it; MakeOS still has the email limits. */
export const requeueFailed = internalMutation({
  args: {},
  handler: async (ctx) => {
    const failed = await ctx.db
      .query("networkRequests")
      .withIndex("by_forwardStatus", (q: any) => q.eq("forwardStatus", "failed"))
      .take(100);
    for (const row of failed) {
      await ctx.db.patch(row._id, {
        forwardStatus: "pending",
        forwardAttempts: 0,
        updatedAt: Date.now(),
      });
      await ctx.scheduler.runAfter(0, internal.network.forwardToMakeos, {
        requestId: row._id,
      });
    }
    return { requeued: failed.length };
  },
});

/* ── Admin ──────────────────────────────────────────────────────────────── */

export const dashboard = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const requestedLimit = args.limit ?? 100;
    const limit = Math.max(1, Math.min(requestedLimit, 500));
    const rows = await ctx.db.query("networkRequests").order("desc").take(limit);

    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

    let last24Hours = 0;
    let last7Days = 0;
    let failed = 0;
    for (const row of rows) {
      if (row.createdAt >= oneDayAgo) last24Hours += 1;
      if (row.createdAt >= sevenDaysAgo) last7Days += 1;
      if (row.forwardStatus === "failed") failed += 1;
    }

    /* The claim hash and IP hash stay server-side: nothing in the admin needs
       them, and a hash is still an identifier. */
    const requests = rows.map((row: any) => ({
      _id: row._id,
      name: row.name as string,
      email: row.email as string,
      organisation: row.organisation as string | undefined,
      use: row.use as string | undefined,
      forwardStatus: row.forwardStatus as "pending" | "forwarded" | "failed",
      forwardAttempts: row.forwardAttempts as number,
      forwardError: row.forwardError as string | undefined,
      makeosRequestId: row.makeosRequestId as string | undefined,
      createdAt: row.createdAt as number,
    }));

    return {
      requests,
      stats: {
        totalLoaded: rows.length,
        last24Hours,
        last7Days,
        failed,
      },
    };
  },
});
