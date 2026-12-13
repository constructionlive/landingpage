/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as agent from "../agent.js";
import type * as agentAuth from "../agentAuth.js";
import type * as auth from "../auth.js";
import type * as contact from "../contact.js";
import type * as dataDeletion from "../dataDeletion.js";
import type * as earlyAccess from "../earlyAccess.js";
import type * as emails from "../emails.js";
import type * as functions from "../functions.js";
import type * as http from "../http.js";
import type * as landingPages from "../landingPages.js";
import type * as network from "../network.js";
import type * as networkForward from "../networkForward.js";
import type * as newsletter from "../newsletter.js";
import type * as posts from "../posts.js";
import type * as quotes from "../quotes.js";
import type * as trial from "../trial.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  agent: typeof agent;
  agentAuth: typeof agentAuth;
  auth: typeof auth;
  contact: typeof contact;
  dataDeletion: typeof dataDeletion;
  earlyAccess: typeof earlyAccess;
  emails: typeof emails;
  functions: typeof functions;
  http: typeof http;
  landingPages: typeof landingPages;
  network: typeof network;
  networkForward: typeof networkForward;
  newsletter: typeof newsletter;
  posts: typeof posts;
  quotes: typeof quotes;
  trial: typeof trial;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
