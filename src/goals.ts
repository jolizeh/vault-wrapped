import { Strings } from "./i18n";
import { NoteRecord, YearStats } from "./types";

/**
 * Goals are saved per year + folder selection (in the plugin's data.json) and
 * checked in the following year's recap. See PROZESS-LOG D15.
 */
export type ResMetric = "linksPerNote" | "orphanShare" | "activeDays" | "notes" | "words" | "links";

export interface Resolution {
	metric: ResMetric;
	now: number;
	target: number;
	/** "atLeast": reach target or more; "below": stay under target */
	mode: "atLeast" | "below";
}

export interface Goals {
	v: 1;
	year: number;
	created: string; // ISO date the recap was made
	resolution: Resolution | null;
	stubs: string[];
	treasures: string[];
	noOverview: string[];
	lonelyTags: number;
}

export interface GoalCheck {
	label: string;
	reached: boolean;
	detail: string;
}

export function metricValue(s: YearStats, m: ResMetric): number {
	switch (m) {
		case "linksPerNote": return s.linksPerNote;
		case "orphanShare": return s.notes ? s.orphans / s.notes : 0;
		case "activeDays": return s.activeDays;
		case "notes": return s.notes;
		case "words": return s.words;
		case "links": return s.links;
	}
}

/** 7 · Resolution: biggest drop vs last year, else a benchmark. Targets are rules of thumb (README). */
export function pickResolution(s: YearStats, prev: YearStats | null): Resolution | null {
	if (s.notes === 0) return null;
	if (prev && prev.notes > 0) {
		const rows: [ResMetric, number, number][] = [
			["notes", s.notes, prev.notes],
			["words", s.words, prev.words],
			["links", s.links, prev.links],
		];
		const worst = rows.map(([m, a, b]) => ({ m, a, b, d: (a - b) / (b || 1) })).sort((x, y) => x.d - y.d)[0];
		if (worst.d < -0.05) return { metric: worst.m, now: worst.a, target: worst.b, mode: "atLeast" };
	}
	if (s.linksPerNote < 1) return { metric: "linksPerNote", now: s.linksPerNote, target: 1, mode: "atLeast" };
	const orphanShare = s.orphans / s.notes;
	if (orphanShare > 0.25) {
		// a quarter fewer unlinked notes, rounded down to 5 %, never below 25 %
		const target = Math.max(0.25, Math.floor((orphanShare * 0.75) / 0.05) * 0.05);
		return { metric: "orphanShare", now: orphanShare, target, mode: "below" };
	}
	const target = Math.min(365, Math.ceil((s.activeDays * 1.2) / 10) * 10);
	return { metric: "activeDays", now: s.activeDays, target, mode: "atLeast" };
}

export function buildGoals(s: YearStats, prev: YearStats | null, created: Date): Goals {
	return {
		v: 1,
		year: s.year,
		created: created.toISOString().slice(0, 10),
		resolution: null, // resolution removed from the recap (Joli, 11.12.2026); field kept for old saved goals
		stubs: s.insights.stubs.map((x) => x.path),
		treasures: s.insights.treasures.map((x) => x.path),
		noOverview: s.insights.noOverview.map((x) => x.tag),
		lonelyTags: s.insights.lonelyTags.length,
	};
}

/** Same rule as in computeInsights: a note named like the tag, or one note linking ≥ half of the tagged notes. */
export function hasOverview(tag: string, all: NoteRecord[]): boolean {
	const tagged = new Set(all.filter((r) => r.tags.includes(tag)).map((r) => r.path));
	if (tagged.size === 0) return true; // tag gone = cleaned up
	const last = tag.split("/").pop()!;
	const names = new Set(all.map((r) => r.basename.toLowerCase()));
	if (names.has(tag) || names.has(last) || names.has(last.replace(/[-_]/g, " "))) return true;
	return all.some((r) => r.outLinks.filter((l) => tagged.has(l)).length >= tagged.size / 2);
}

export function checkGoals(
	g: Goals,
	s: YearStats,
	all: NoteRecord[],
	t: Strings,
	fmtMetric: (m: ResMetric, v: number) => string,
): GoalCheck[] {
	const k = t.gl;
	const out: GoalCheck[] = [];
	const byPath = new Map(all.map((r) => [r.path, r]));
	if (g.resolution) {
		const r = g.resolution;
		const v = metricValue(s, r.metric);
		const reached = r.mode === "atLeast" ? v >= r.target : v < r.target;
		out.push({ label: k.resolution, reached, detail: k.resolutionDetail(t.metricNames[r.metric], fmtMetric(r.metric, r.target), fmtMetric(r.metric, v), r.mode) });
	}
	const stubs = g.stubs.map((p) => byPath.get(p)).filter((r): r is NoteRecord => !!r);
	if (stubs.length) {
		const grown = stubs.filter((r) => r.words >= 50).length;
		out.push({ label: k.stubs, reached: grown >= Math.ceil(stubs.length / 2), detail: k.stubsDetail(grown, stubs.length) });
	}
	const treasures = g.treasures.map((p) => byPath.get(p)).filter((r): r is NoteRecord => !!r);
	if (treasures.length) {
		const since = new Date(g.created + "T00:00:00").getTime();
		const reread = treasures.filter((r) => r.mtime.getTime() > since).length;
		out.push({ label: k.treasures, reached: reread > 0, detail: k.treasuresDetail(reread, treasures.length) });
	}
	if (g.noOverview.length) {
		const done = g.noOverview.filter((tag) => hasOverview(tag, all));
		out.push({ label: k.overview, reached: done.length === g.noOverview.length, detail: k.overviewDetail(done.length, g.noOverview.length, g.noOverview) });
	}
	if (g.lonelyTags > 0) {
		const now = s.insights.lonelyTags.length;
		out.push({ label: k.tags, reached: now < g.lonelyTags, detail: k.tagsDetail(g.lonelyTags, now) });
	}
	return out;
}
