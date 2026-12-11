import { DateSource, NoteRecord } from "./types";

const ISO = /(\d{4})-(\d{2})-(\d{2})/;
const COMPACT = /(?:^|[^\d])(\d{4})(\d{2})(\d{2})(?:[^\d]|$)/;
const GERMAN = /(\d{1,2})\.(\d{1,2})\.(\d{4})/;

function valid(y: number, m: number, d: number): Date | null {
	if (y < 1970 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
	const date = new Date(y, m - 1, d, 12, 0, 0);
	return date.getMonth() === m - 1 ? date : null;
}

/** Finds a date inside a file name (ISO 2025-03-14, compact 20250314, German 14.03.2025). */
export function dateFromName(name: string): Date | null {
	let m = name.match(ISO);
	if (m) return valid(+m[1], +m[2], +m[3]);
	m = name.match(GERMAN);
	if (m) return valid(+m[3], +m[2], +m[1]);
	m = name.match(COMPACT);
	if (m) return valid(+m[1], +m[2], +m[3]);
	return null;
}

/** A daily note's whole name *is* a date (optionally followed by a weekday or short suffix). */
export function looksLikeDailyName(name: string): boolean {
	return /^(\d{4}-\d{2}-\d{2}|\d{1,2}\.\d{1,2}\.\d{4}|\d{8})([ _-]\p{L}{0,12})?$/u.test(name.trim());
}

/** Parses a frontmatter value (string, number, Date). Returns [date, hasTime]. */
export function dateFromFrontmatter(v: unknown): [Date, boolean] | null {
	if (v == null) return null;
	if (v instanceof Date && !isNaN(v.getTime())) return [v, true];
	if (typeof v !== "string" && typeof v !== "number") return null;
	const s = String(v).trim();
	if (!s) return null;
	const hasTime = /\d{1,2}:\d{2}/.test(s);
	if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
		const d = new Date(hasTime ? s.replace(" ", "T") : s + "T12:00:00");
		if (!isNaN(d.getTime())) return [d, hasTime];
	}
	const fromName = dateFromName(s);
	return fromName ? [fromName, false] : null;
}

export interface RawFile {
	path: string;
	basename: string;
	folder: string;
	ctime: number;
	mtime: number;
	frontmatter?: Record<string, unknown>;
}

export function resolveDate(
	f: RawFile,
	source: DateSource,
	keys: string[],
	isDaily: boolean,
): Pick<NoteRecord, "date" | "hasTime" | "dateOrigin"> {
	const fm = () => {
		for (const k of keys) {
			const hit = dateFromFrontmatter(f.frontmatter?.[k]);
			if (hit) return { date: hit[0], hasTime: hit[1], dateOrigin: "frontmatter" as const };
		}
		return null;
	};
	const fn = () => {
		const d = dateFromName(f.basename);
		return d ? { date: d, hasTime: false, dateOrigin: "filename" as const } : null;
	};
	const created = { date: new Date(f.ctime), hasTime: true, dateOrigin: "created" as const };
	const modified = { date: new Date(f.mtime), hasTime: true, dateOrigin: "modified" as const };

	switch (source) {
		case "frontmatter":
			return fm() ?? created;
		case "filename":
			return fn() ?? created;
		case "created":
			return created;
		case "modified":
			return modified;
		case "auto":
		default:
			// Daily notes: the name is the truth. Otherwise: explicit frontmatter > date in name > file creation time.
			return (isDaily ? fn() : null) ?? fm() ?? fn() ?? created;
	}
}
