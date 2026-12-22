export type DateSource = "auto" | "frontmatter" | "filename" | "created" | "modified";
/** pastel = the original look; horse = Chinese zodiac; developer = terminal; writing = letters and stamps */
export type RecapStyle = "pastel" | "horse" | "developer" | "writing";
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
	/** how many earlier years the comparison may show (years without notes are skipped) */
	compareYears: number;
	openAfterCreate: boolean;
	shareCard: boolean;
	showInGraph: boolean;
	shareRatio: "9:16" | "4:5" | "1:1";
	sharePalette: import("./share").SharePalette;
	/** recap colours in Obsidian: follow the app theme, or force light/dark */
	recapTheme: "auto" | "light" | "dark";
	/** look of the recap, written into the note as a CSS class (see themes.ts) */
	recapStyle: RecapStyle;
	/** closing page "Gratitude & outlook" (remembered from the create dialog) */
	gratitude: boolean;
	/** person notes: folders and #tags, comma separated; empty = detect automatically */
	peopleSource: string;
	/** saved takeaway goals, key = `${year}|${scope}` (see goals.ts) */
	goals: Record<string, import("./goals").Goals>;
	/** Developer mode: adds a code recap (code blocks, languages, code type, code takeaways) for people who write code in their notes */
	devMode: boolean;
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
	compareYears: 5,
	openAfterCreate: true,
	shareCard: false,
	showInGraph: false,
	shareRatio: "9:16",
	sharePalette: "pastel",
	recapTheme: "auto",
	recapStyle: "pastel",
	gratitude: false,
	peopleSource: "",
	goals: {},
	devMode: false,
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
	/** fenced code blocks and inline code in the note; null/missing = no code */
	code?: CodeInfo | null;
	/** daily notes only: sentences of gratitude (see gratitude.ts), filled when the closing page is on */
	thanks?: string[];
}

/** Code found in one note (see code.ts). `langs` and `langLines` use normalised keys, "" = no language given. */
export interface CodeInfo {
	blocks: number;
	lines: number;
	langs: Record<string, number>;
	langLines: Record<string, number>;
	unlabeled: number;
	inline: number;
	/** lines of the longest block */
	longest: number;
	/** blocks per software role (see roles.ts); blocks without a clear role are missing */
	roles: Partial<Record<RoleId, number>>;
}

export interface GratitudeQuote {
	path: string;
	text: string;
}

export interface GratitudeStats {
	/** person notes by number of this year's notes linking to them */
	people: Ranked[];
	quotes: GratitudeQuote[];
}

/** Software roles a single code block can belong to. */
export type RoleId = "frontend" | "backend" | "mobile" | "devops" | "data" | "ml" | "systems" | "security" | "qa" | "architect";
/** The year's role: one of the above, a mix of front and back, or no clear focus. */
export type CodeTypeId = RoleId | "fullstack" | "generalist";
export type CodeStyleId = "docs" | "monolith" | "oneliner" | "snippets";

/** Developer mode: code stats for one year. */
export interface CodeStats {
	year: number;
	notes: number;
	codeNotes: number;
	blocks: number;
	lines: number;
	inline: number;
	inlineNotes: number;
	unlabeled: number;
	/** languages by number of blocks (without unlabeled blocks) */
	langs: Ranked[];
	langLines: Record<string, number>;
	/** share of the top language among blocks with a language */
	topShare: number;
	newLangs: string[];
	longest: { path: string; lines: number; lang: string } | null;
	/** code blocks per month */
	months: number[];
	avgLines: number;
	/** prose words in code notes per code block */
	wordsPerBlock: number;
	bare: string[];
	bareCount: number;
	noOverview: { lang: string; notes: number } | null;
	/** software roles by number of blocks, largest first */
	roles: { key: RoleId; count: number }[];
	/** null when fewer than ROLE_MIN_BLOCKS blocks have a role */
	type: CodeTypeId | null;
	style: CodeStyleId;
}

/**
 * Non-Markdown files (images, PDFs, canvas, other attachments) added in the year, by creation date (ctime).
 * Shown as one line in the recap; never part of the note stats.
 */
export interface OtherFiles {
	total: number;
	images: number;
	pdfs: number;
	canvas: number;
	other: number;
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
