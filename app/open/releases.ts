/* Release manifests for the apps with an installer on /open and /local.

   Takeoff Beam and WorkLive publish the same way: a publish script uploads
   the installers to the public R2 bucket and writes `<app>/latest.json`
   beside them. Both are fetched with a revalidate window, so a new installer
   shows up on the page without a site deploy. */

const R2_BASE = "https://pub-061018a047d54079b309fb16a26a1ce0.r2.dev/";

/* Ten minutes: long enough that the page is not hammering R2, short enough
   that a release is visible on the site the same morning. Matches the
   `revalidate` export on both pages. */
const REVALIDATE_SECONDS = 600;

/* The buttons point at the stable `latest/` paths, which the publish script
   overwrites on every release, rather than the versioned paths the manifest
   lists. A link copied from this page into an email or a forum post then
   keeps working for the newest build instead of the one that was current
   the day it was pasted. The manifest is still read for the version line and
   the date. */
export const TAKEOFF_LATEST = {
	mac: `${R2_BASE}takeoff-desk/latest/Takeoff-Desk-arm64.dmg`,
	windows: `${R2_BASE}takeoff-desk/latest/Takeoff-Desk-x64-setup.exe`,
	film: `${R2_BASE}takeoff-desk/latest/Takeoff-Desk-launch.mp4`,
};

export const WORKLIVE_LATEST = {
	mac: `${R2_BASE}worklive/latest/WorkLive-arm64.dmg`,
	windows: `${R2_BASE}worklive/latest/WorkLive-x64-setup.exe`,
};

const TAKEOFF_MANIFEST_URL = `${R2_BASE}takeoff-desk/latest.json`;
const WORKLIVE_MANIFEST_URL = `${R2_BASE}worklive/latest.json`;

export const TAKEOFF_GITHUB_URL = "https://github.com/constructionlive/takeoffbeam";

export interface Build {
	url: string;
	/** Bytes, or null if unknown. */
	sizeBytes: number | null;
}

export interface AppRelease {
	version: string | null;
	/** ISO date, or null. */
	releaseDate: string | null;
	mac: Build | null;
	/** Null when there is no Windows build to offer: the page says "coming soon". */
	windows: Build | null;
}

/* The manifest both publish scripts write. `windows-x64` is optional: WorkLive
   ships for Mac first. */
interface Manifest {
	version?: string;
	date?: string;
	downloads?: Partial<Record<"macos-arm64" | "windows-x64", string>>;
}

/* Null on any failure. A 404 is expected for an app that has not published
   its first build yet (WorkLive before its first upload), so it is not
   logged: the build and every revalidation would otherwise print an error for
   a state that is correct. Anything else, including no network during an
   offline build, is logged once and still renders the page. */
async function readManifest(url: string, app: string): Promise<Manifest | null> {
	try {
		const response = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
		if (response.status === 404) return null;
		if (!response.ok) throw new Error(`manifest ${response.status}`);
		return (await response.json()) as Manifest;
	} catch (error) {
		console.error(`/open: could not read the ${app} manifest`, error);
		return null;
	}
}

/* The manifests carry URLs but not sizes, so the size comes from a HEAD on
   the file. It is the one number a cautious buyer reads before clicking, and
   nobody should start a download of unknown size on site LTE. `ok` is false
   when the file is not there, which is how a Windows build that the manifest
   lists but the bucket does not hold yet stays off the page. */
async function head(url: string): Promise<{ ok: boolean; sizeBytes: number | null }> {
	try {
		const response = await fetch(url, { method: "HEAD", next: { revalidate: REVALIDATE_SECONDS } });
		if (!response.ok) return { ok: false, sizeBytes: null };
		const length = response.headers.get("content-length");
		return { ok: true, sizeBytes: length ? Number(length) : null };
	} catch {
		return { ok: false, sizeBytes: null };
	}
}

async function getTakeoffRelease(): Promise<AppRelease> {
	const [manifest, mac, windows] = await Promise.all([
		readManifest(TAKEOFF_MANIFEST_URL, "Takeoff Beam"),
		head(TAKEOFF_LATEST.mac),
		head(TAKEOFF_LATEST.windows),
	]);
	/* The buttons do not depend on the manifest, so a failed read only costs
	   the version line. A failed HEAD only costs the size. */
	return {
		version: manifest?.version ?? null,
		releaseDate: manifest?.date ?? null,
		mac: { url: TAKEOFF_LATEST.mac, sizeBytes: mac.sizeBytes },
		windows: { url: TAKEOFF_LATEST.windows, sizeBytes: windows.sizeBytes },
	};
}

/* WorkLive is Apple Silicon first; Windows follows. The Mac button always
   renders and points at the stable link, even before the first upload, so the
   page never loses its download. The Windows button appears only once the
   manifest lists a `windows-x64` build AND the stable .exe answers a HEAD;
   until then the page says "coming soon" rather than offering a dead link. */
export async function getWorkLiveRelease(): Promise<AppRelease> {
	const [manifest, mac] = await Promise.all([
		readManifest(WORKLIVE_MANIFEST_URL, "WorkLive"),
		head(WORKLIVE_LATEST.mac),
	]);
	const windows = manifest?.downloads?.["windows-x64"] ? await head(WORKLIVE_LATEST.windows) : null;
	return {
		version: manifest?.version ?? null,
		releaseDate: manifest?.date ?? null,
		mac: { url: WORKLIVE_LATEST.mac, sizeBytes: mac.sizeBytes },
		windows: windows?.ok ? { url: WORKLIVE_LATEST.windows, sizeBytes: windows.sizeBytes } : null,
	};
}

export type ReleaseMap = Record<"worklive" | "takeoff", AppRelease>;

export async function getReleases(): Promise<ReleaseMap> {
	const [worklive, takeoff] = await Promise.all([getWorkLiveRelease(), getTakeoffRelease()]);
	return { worklive, takeoff };
}

/** "47 MB", in the decimal megabytes every download page and OS reports. */
export function formatSize(bytes: number | null): string | null {
	if (!bytes) return null;
	return `${Math.round(bytes / 1e6)} MB`;
}

/** Fixed locale so the server-rendered string can't drift by deploy region. */
export function formatReleaseDate(iso: string | null): string | null {
	if (!iso) return null;
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return null;
	return new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	}).format(date);
}

/** "Version 0.0.24 · Released 6 Dec 2026", or null before the first release.
    The size is on the download buttons, per platform. */
export function releaseLine(release: AppRelease | undefined): string | null {
	if (!release?.version) return null;
	const released = formatReleaseDate(release.releaseDate);
	return [`Version ${release.version}`, released && `Released ${released}`].filter(Boolean).join(" · ");
}
