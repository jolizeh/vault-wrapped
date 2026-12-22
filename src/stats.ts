import { Insights, NoteRecord, OtherFiles, PersonaId, Ranked, YearStats } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function rank(map: Map<string, number>, n: number): Ranked[] {
	return [...map.entries()]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, n)
		.map(([key, count]) => ({ key, count }));
}

function inc(map: Map<string, number>, key: string, by = 1) {
	map.set(key, (map.get(key) ?? 0) + by);
}

function longestRun(sortedDays: string[]): { days: number; start: string; end: string } {
	let best = { days: 0, start: "", end: "" };
	let runStart = "";
	let runLen = 0;
	let prev: Date | null = null;
	for (const k of sortedDays) {
		const d = new Date(k + "T12:00:00");
		if (prev && Math.round((d.getTime() - prev.getTime()) / 86400000) === 1) {
			runLen++;
		} else {
			runLen = 1;
			runStart = k;
		}
		if (runLen > best.days) best = { days: runLen, start: runStart, end: k };
		prev = d;
	}
	return best;
}

/** Longest stretch without a new note between two active days. start/end = first and last empty day. */
function longestGap(sortedDays: string[]): { days: number; start: string; end: string } | null {
	let best: { days: number; start: string; end: string } | null = null;
	for (let i = 1; i < sortedDays.length; i++) {
		const a = new Date(sortedDays[i - 1] + "T12:00:00");
		const b = new Date(sortedDays[i] + "T12:00:00");
		const gap = Math.round((b.getTime() - a.getTime()) / 86400000) - 1;
		if (gap >= 2 && (!best || gap > best.days)) {
			best = { days: gap, start: dayKey(new Date(a.getTime() + 86400000)), end: dayKey(new Date(b.getTime() - 86400000)) };
		}
	}
	return best;
}

/**
 * Pure statistics. `all` is every note in scope (all years) so that backlinks,
 * "new tags" and "edited old notes" can be computed.
 */
export function computeYear(all: NoteRecord[], year: number, now: Date = new Date()): YearStats {
	const inYear = all.filter((r) => r.date.getFullYear() === year);
	const earlier = all.filter((r) => r.date.getFullYear() < year);

	// Backlinks across the whole scope
	const backlinks = new Map<string, number>();
	for (const r of all) for (const t of new Set(r.outLinks)) if (t !== r.path) inc(backlinks, t);

	const tagCount = new Map<string, number>();
	const folderCount = new Map<string, number>();
	const dayCount = new Map<string, number>();
	const months = new Array<number>(12).fill(0);
	const weekdays = new Array<number>(7).fill(0);
	const hours = new Array<number>(24).fill(0);
	let timed = 0;
	let words = 0;
	let links = 0;
	let longest: { path: string; words: number } | null = null;
	let hub: { path: string; count: number } | null = null;
	let mostLinked: { path: string; count: number } | null = null;
	const orphanList: string[] = [];
	const origins: Record<string, number> = {};

	for (const r of inYear) {
		words += r.words;
		links += r.outLinks.length;
		for (const t of new Set(r.tags)) inc(tagCount, t);
		inc(folderCount, r.folder || "/");
		inc(dayCount, dayKey(r.date));
		months[r.date.getMonth()]++;
		weekdays[(r.date.getDay() + 6) % 7]++;
		if (r.hasTime) {
			hours[r.date.getHours()]++;
			timed++;
		}
		origins[r.dateOrigin] = (origins[r.dateOrigin] ?? 0) + 1;
		if (!longest || r.words > longest.words) longest = { path: r.path, words: r.words };
		const out = new Set(r.outLinks).size;
		if (out > 0 && (!hub || out > hub.count)) hub = { path: r.path, count: out };
		const bl = backlinks.get(r.path) ?? 0;
		if (bl > 0 && (!mostLinked || bl > mostLinked.count)) mostLinked = { path: r.path, count: bl };
		if (bl === 0 && r.outLinks.length === 0 && !r.isDaily) orphanList.push(r.path);
	}

	const earlierTags = new Set<string>();
	for (const r of earlier) for (const t of r.tags) earlierTags.add(t);
	// "New" only makes sense if there is history to compare with
	const newTags = earlier.length ? [...tagCount.keys()].filter((t) => !earlierTags.has(t)).sort() : [];

	const yearStart = new Date(year, 0, 1).getTime();
	const edited = earlier.filter((r) => r.mtime.getFullYear() === year && r.mtime.getTime() >= yearStart).length;

	const days = [...dayCount.keys()].sort();
	let busiestDay: { day: string; count: number } | null = null;
	for (const [day, count] of dayCount) if (!busiestDay || count > busiestDay.count) busiestDay = { day, count };

	// Sync/copy artefact: >30 % of (≥20) notes share one creation day
	let suspiciousDates: YearStats["suspiciousDates"] = null;
	const createdBased = inYear.filter((r) => r.dateOrigin === "created" || r.dateOrigin === "modified");
	if (createdBased.length >= 20) {
		const c = new Map<string, number>();
		for (const r of createdBased) inc(c, dayKey(r.date));
		const top = rank(c, 1)[0];
		if (top && top.count / createdBased.length > 0.3) suspiciousDates = { day: top.key, share: top.count / createdBased.length };
	}

	const dailyNotes = inYear.filter((r) => r.isDaily);
	const daily = dailyNotes.length
		? {
				count: dailyNotes.length,
				share: dailyNotes.length / inYear.length,
				streak: longestRun([...new Set(dailyNotes.map((r) => dayKey(r.date)))].sort()).days,
			}
		: null;

	const sorted = [...inYear].sort((a, b) => a.date.getTime() - b.date.getTime());

	const base: Omit<YearStats, "persona" | "insights"> = {
		year,
		notes: inYear.length,
		words,
		avgWords: inYear.length ? Math.round(words / inYear.length) : 0,
		edited,
		links,
		linksPerNote: inYear.length ? links / inYear.length : 0,
		tagsUsed: tagCount.size,
		newTags,
		topTags: rank(tagCount, 5),
		topFolders: rank(folderCount, 5),
		months,
		weekdays,
		// Time-of-day is meaningless when creation dates come from a sync/import batch
		hours: !suspiciousDates && timed >= Math.max(5, inYear.length * 0.5) ? hours : null,
		activeDays: days.length,
		longestStreak: longestRun(days),
		busiestDay,
		longestPause: longestGap(days),
		firstNoteDay: sorted[0] ? dayKey(sorted[0].date) : null,
		dayCounts: Object.fromEntries(dayCount),
		busiestDayNote: busiestDay
			? [...inYear].filter((r) => dayKey(r.date) === busiestDay.day).sort((a, b) => b.words - a.words)[0]?.path ?? null
			: null,
		streakFirstNote: (() => {
			const st = longestRun(days);
			if (st.days < 2) return null;
			return sorted.find((r) => dayKey(r.date) === st.start)?.path ?? null;
		})(),
		lengthBuckets: inYear.reduce(
			(b, r) => {
				b[r.words < 100 ? 0 : r.words < 300 ? 1 : r.words < 800 ? 2 : 3]++;
				return b;
			},
			[0, 0, 0, 0] as [number, number, number, number],
		),
		longestNote: longest,
		mostLinked,
		hubNote: hub,
		orphans: orphanList.length,
		orphanExamples: orphanList.slice(0, 3),
		firstNote: sorted[0]?.path ?? null,
		lastNote: sorted[sorted.length - 1]?.path ?? null,
		daily,
		dateOrigins: origins,
		suspiciousDates,
	};
	const p = persona(base, inYear.length);
	return { ...base, persona: p, insights: computeInsights(all, inYear, backlinks, base, year, now) };
}

/** Card scales: a bar is full at these values (shared with the card in render.ts). */
export const CARD_MAX = { connection: 3, depth: 800, range: 40, rhythm: 200 };

/**
 * Persona = the card stat that stands out most (D18, Joli 11.12.2026).
 * Each stat is scaled 0–1 by CARD_MAX. The strongest wins if it is ≥ 0.2 and at least
 * 0.15 above the average of the other three; otherwise All-Rounder.
 * Daily-note vaults (≥ 50 % daily notes) are always Journalers.
 */
export function persona(s: Omit<YearStats, "persona" | "insights">, n: number): PersonaId {
	if (n === 0) return "allrounder";
	if (s.daily && s.daily.share >= 0.5) return "journaler";
	const scores: [PersonaId, number][] = [
		["networker", Math.min(1, s.linksPerNote / CARD_MAX.connection)],
		["deepdiver", Math.min(1, s.avgWords / CARD_MAX.depth)],
		["curator", Math.min(1, s.tagsUsed / CARD_MAX.range)],
		["journaler", Math.min(1, s.activeDays / CARD_MAX.rhythm)],
	];
	const sorted = [...scores].sort((a, b) => b[1] - a[1]);
	const [top, topScore] = sorted[0];
	const othersAvg = sorted.slice(1).reduce((a, x) => a + x[1], 0) / 3;
	return topScore >= 0.2 && topScore - othersAvg >= 0.15 ? top : "allrounder";
}

/** Returns index of max value, or -1 when all zero. */
export function argmax(arr: number[]): number {
	let best = -1;
	let max = 0;
	arr.forEach((v, i) => {
		if (v > max) {
			max = v;
			best = i;
		}
	});
	return best;
}

const norm = (t: string) => t.replace(/[-_\s]/g, "").replace(/(s|es|en|n)$/, "");

/** Levenshtein distance, early exit above 1 (we only care about "one letter off"). */
function oneOff(a: string, b: string): boolean {
	if (a === b) return false;
	if (Math.abs(a.length - b.length) > 1) return false;
	let i = 0;
	while (i < a.length && i < b.length && a[i] === b[i]) i++;
	if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
	return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

export function computeInsights(
	all: NoteRecord[],
	inYear: NoteRecord[],
	backlinks: Map<string, number>,
	s: Omit<YearStats, "persona" | "insights">,
	year: number,
	now: Date,
): Insights {
	const bl = (p: string) => backlinks.get(p) ?? 0;
	const name = (p: string) => (p.split("/").pop() ?? p).replace(/\.md$/, "").toLowerCase();

	// 2 · Stubs: short notes from this year, the most-referenced first
	// Notes that are mostly code are not "unfinished thoughts" (developer mode has its own takeaway for them)
	const stubAll = inYear.filter((r) => !r.isDaily && r.words < 50 && !r.code?.blocks);
	const stubs = stubAll
		.map((r) => ({ path: r.path, words: r.words, backlinks: bl(r.path) }))
		.sort((a, b) => b.backlinks - a.backlinks || a.words - b.words)
		.slice(0, 5);

	// 3 · Forgotten treasures: long, untouched for 6+ months, hardly linked (skipped when dates are unreliable)
	const ref = Math.min(now.getTime(), new Date(year, 11, 31, 23, 59).getTime());
	const sixMonths = 182 * 86400000;
	const treasures = s.suspiciousDates
		? []
		: all
				.filter((r) => !r.isDaily && r.words > 500 && r.date.getFullYear() <= year && ref - r.mtime.getTime() > sixMonths && bl(r.path) <= 1)
				.sort((a, b) => b.words - a.words)
				.slice(0, 3)
				.map((r) => ({ path: r.path, words: r.words, months: Math.floor((ref - r.mtime.getTime()) / (30.4 * 86400000)) }));

	// 4 · Topics without an overview note: ≥5 notes share a tag, but no note is named like it or links to half of them
	const byTag = new Map<string, Set<string>>();
	for (const r of all) for (const t of r.isDaily ? [] : r.tags) {
		if (!byTag.has(t)) byTag.set(t, new Set());
		byTag.get(t)!.add(r.path);
	}
	const names = new Set(all.map((r) => name(r.path)));
	const noOverview: Insights["noOverview"] = [];
	for (const [tag, notes] of byTag) {
		if (notes.size < 5) continue;
		const last = tag.split("/").pop()!.replace(/[-_]/g, " ");
		if (names.has(tag) || names.has(last) || names.has(tag.split("/").pop()!)) continue;
		const hub = all.some((r) => r.outLinks.filter((l) => notes.has(l)).length >= notes.size / 2);
		if (!hub) noOverview.push({ tag, notes: notes.size });
	}
	noOverview.sort((a, b) => b.notes - a.notes);

	// 5 · Abandoned tags: used once only, and look-alike spellings
	const lonelyTags = [...byTag].filter(([, n]) => n.size === 1).map(([t]) => t).sort();
	const tags = [...byTag.keys()];
	const lookalikeTags: [string, string][] = [];
	for (let i = 0; i < tags.length && lookalikeTags.length < 3; i++)
		for (let j = i + 1; j < tags.length && lookalikeTags.length < 3; j++) {
			const a = tags[i], b = tags[j];
			const na = norm(a), nb = norm(b);
			if (na === nb || (Math.min(na.length, nb.length) >= 5 && oneOff(na, nb))) lookalikeTags.push([a, b]);
		}

	// 6 · Best writing slot (needs real times, so never with sync-suspect dates)
	let slot: Insights["slot"] = null;
	const wd = argmax(s.weekdays);
	if (!s.suspiciousDates && wd >= 0 && inYear.length >= 10) {
		let hourStart: number | null = null;
		if (s.hours) {
			let best = 0;
			for (let h = 0; h < 24; h++) {
				const sum = s.hours[h] + s.hours[(h + 1) % 24] + s.hours[(h + 2) % 24];
				if (sum > best) { best = sum; hourStart = h; }
			}
		}
		slot = { weekday: wd, hourStart };
	}

	return { stubs, stubCount: stubAll.length, treasures, noOverview: noOverview.slice(0, 2), lonelyTags, lookalikeTags, slot };
}

const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "avif", "heic", "heif", "tif", "tiff"]);

/** Counts non-Markdown files created in `year` (by ctime, like notes without a better date). */
export function countOtherFiles(files: { extension: string; ctime: number }[], year: number): OtherFiles {
	const r: OtherFiles = { total: 0, images: 0, pdfs: 0, canvas: 0, other: 0 };
	for (const f of files) {
		const ext = f.extension.toLowerCase();
		if (ext === "md" || new Date(f.ctime).getFullYear() !== year) continue;
		r.total++;
		if (IMAGE_EXT.has(ext)) r.images++;
		else if (ext === "pdf") r.pdfs++;
		else if (ext === "canvas") r.canvas++;
		else r.other++;
	}
	return r;
}
