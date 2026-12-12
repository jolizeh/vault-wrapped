export type DateSource = "auto" | "frontmatter" | "filename" | "created" | "modified";
export type DailyMode = "auto" | "on" | "off";
export type Lang = "de" | "en";

export interface WrappedSettings {
	language: Lang;
	dateSource: DateSource;
	frontmatterKeys: string; // comma separated, e.g. "created, date"
	dailyMode: DailyMode;
	dailyFolder: string; // optional hint, e.g. "Journal/Daily"
	includeFolders: string[]; // empty = whole vault
	excludeFolders: string[];
	outputFolder: string;
	compareLastYear: boolean;
	openAfterCreate: boolean;
	shareCard: boolean;
	showInGraph: boolean;
	shareRatio: "9:16" | "4:5" | "1:1";
	sharePalette: "pastel" | "midnight" | "peach" | "sage";
	/** recap colours in Obsidian: follow the app theme, or force light/dark */
	recapTheme: "auto" | "light" | "dark";
	/** saved takeaway goals, key = `${year}|${scope}` (see goals.ts) */
	goals: Record<string, import("./goals").Goals>;
}

export const DEFAULT_SETTINGS: WrappedSettings = {
	language: "en",
	dateSource: "auto",
	frontmatterKeys: "created, date, erstellt",
	dailyMode: "auto",
	dailyFolder: "",
	includeFolders: [],
	excludeFolders: [],
	outputFolder: "Wrapped",
	compareLastYear: true,
	openAfterCreate: true,
	shareCard: false,
	showInGraph: false,
	shareRatio: "9:16",
	sharePalette: "pastel",
	recapTheme: "auto",
	goals: {},
};

/** Everything the stats engine needs to know about one note. Built from the vault, but plain data so it is testable. */
export interface NoteRecord {
	path: string;
	basename: string;
	folder: string;
	/** Date the note "belongs to" (after date-source resolution). */
	date: Date;
	/** true if `date` carries a real time of day (ctime/mtime/frontmatter with time). Filename dates do not. */
	hasTime: boolean;
	dateOrigin: "frontmatter" | "filename" | "created" | "modified";
	mtime: Date;
	words: number;
	tags: string[]; // lower-case, without '#'
	outLinks: string[]; // resolved target paths
	isDaily: boolean;
}

export interface Ranked {
	key: string;
	count: number;
}

export interface YearStats {
	year: number;
	notes: number;
	words: number;
	avgWords: number;
	edited: number; // notes from earlier years that were modified this year
	links: number;
	linksPerNote: number;
	tagsUsed: number;
	newTags: string[];
	topTags: Ranked[];
	topFolders: Ranked[];
	months: number[]; // 12
	weekdays: number[]; // 7, Monday = 0
	hours: number[] | null; // 24, null if no time info
	activeDays: number;
	longestStreak: { days: number; start: string; end: string };
	busiestDay: { day: string; count: number } | null;
	/** longest gap between two active days (days without a new note) */
	longestPause: { days: number; start: string; end: string } | null;
	firstNoteDay: string | null;
	/** a note from the busiest day (the longest one) and the first note of the longest streak */
	busiestDayNote: string | null;
	streakFirstNote: string | null;
	/** new notes per day of this year, key YYYY-MM-DD */
	dayCounts: Record<string, number>;
	/** note lengths: <100, 100–299, 300–799, 800+ words */
	lengthBuckets: [number, number, number, number];
	longestNote: { path: string; words: number } | null;
	mostLinked: { path: string; count: number } | null; // most backlinks among this year's notes
	hubNote: { path: string; count: number } | null; // most outgoing links
	orphans: number;
	orphanExamples: string[];
	firstNote: string | null;
	lastNote: string | null;
	daily: { count: number; share: number; streak: number } | null;
	dateOrigins: Record<string, number>;
	suspiciousDates: { day: string; share: number } | null; // sync/copy artefacts
	persona: PersonaId;
	insights: Insights;
}

/** Rule-based takeaways (see PROZESS-LOG.md §9). Each is null/empty when its rule does not fire. */
export interface Insights {
	stubs: { path: string; words: number; backlinks: number }[];
	stubCount: number;
	treasures: { path: string; words: number; months: number }[];
	noOverview: { tag: string; notes: number }[];
	lonelyTags: string[]; // used exactly once in scope
	lookalikeTags: [string, string][];
	slot: { weekday: number; hourStart: number | null } | null;
}

export type PersonaId =
	| "networker"
	| "deepdiver"
	| "collector"
	| "nightowl"
	| "earlybird"
	| "gardener"
	| "journaler"
	| "curator"
	| "allrounder";
