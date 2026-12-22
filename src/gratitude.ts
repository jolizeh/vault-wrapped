/**
 * "Gratitude & outlook": the optional closing page of the recap.
 * Pure functions only. Everything is read from the vault and written back to the vault, nothing else.
 */
import { STRINGS, Strings } from "./i18n";
import { GratitudeQuote, GratitudeStats, NoteRecord, Ranked } from "./types";

/** Tags, folders and frontmatter types that mark a note as a person (German and English). */
const PERSON_TAGS = new Set(["person", "personen", "persons", "people", "mensch", "menschen", "kontakt", "kontakte", "contact", "contacts"]);
const PERSON_FOLDERS = new Set([...PERSON_TAGS, "freunde", "friends"]);
const PERSON_KEYS = ["type", "typ", "category", "kategorie", "kind"];

export interface NoteFacts {
	path: string;
	basename: string;
	/** lower-case, without '#' */
	tags: string[];
	frontmatter?: Record<string, unknown>;
}

/** "1 People", "👥 People" and "People" are the same folder. */
const bareName = (s: string) => s.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");

const folderParts = (path: string) => path.split("/").slice(0, -1);

/**
 * Is this note about a person? `source` is the setting "People notes" (comma separated folders and #tags).
 * Filled in: only that counts. Empty: common tags (#person), folders (People), frontmatter (type: person) or a name like "@Anna".
 */
export function isPersonNote(n: NoteFacts, source = ""): boolean {
	const own = source
		.split(",")
		.map((x) => x.trim())
		.filter(Boolean);
	if (own.length) {
		return own.some((x) => {
			if (x.startsWith("#")) {
				const tag = x.slice(1).toLowerCase();
				return n.tags.some((t) => t === tag || t.startsWith(tag + "/"));
			}
			const folder = x.replace(/^\/+|\/+$/g, "").toLowerCase();
			return folder !== "" && n.path.toLowerCase().startsWith(folder + "/");
		});
	}
	// "People/People.md" is the overview of the folder, not a person
	if (PERSON_FOLDERS.has(bareName(n.basename))) return false;
	if (/^@\s?\p{L}/u.test(n.basename)) return true;
	if (n.tags.some((t) => PERSON_TAGS.has(t.split("/")[0]))) return true;
	if (folderParts(n.path).some((f) => PERSON_FOLDERS.has(bareName(f)))) return true;
	return PERSON_KEYS.some((k) => {
		const v = n.frontmatter?.[k];
		return (Array.isArray(v) ? (v as unknown[]) : [v]).some((x) => typeof x === "string" && PERSON_TAGS.has(bareName(x)));
	});
}

/** Words of gratitude, as whole words. "dank des Wetters" (= because of) is not one, "vielen Dank" is. */
const THANKS = /(^|[^\p{L}])(danke|dankeschön|dankbar|dankbare[mnrs]?|dankbarkeit|(?:vielen|herzlichen|lieben|besten|großen|tausend) dank|thanks|thank you|thankful|thankfully|grateful|gratefully|gratitude)(?=$|[^\p{L}])/iu;
/** "Nein danke", "not grateful": the word is there, the feeling is not. */
const NEGATED = /(^|[^\p{L}])(nein,?|nicht|kein|keine|no,?|not|never|without|ohne|isn['’]t|wasn['’]t|can['’]t be)\s+(?:\p{L}+\s+)?(danke|dankbar\p{L}*|thanks|thank you|thankful|grateful|gratitude)/iu;

const MAX_QUOTE = 220;
/** A line that shows up in this many daily notes is part of the template, not a thought. */
const TEMPLATE_REPEATS = 3;

const wordCount = (s: string) => (s.match(/[\p{L}\p{N}]+/gu) ?? []).length;

/** Markdown to plain text: links keep their label, formatting marks and block ids go. */
function plain(line: string): string {
	return line
		.replace(/!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\)/g, "")
		.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/<[^>]*>/g, "")
		.replace(/https?:\/\/\S+/g, "")
		.replace(/\s\^[\w-]+$/, "")
		.replace(/\*\*|__|~~|==|[*`]/g, "")
		.replace(/(^|\s)#(?=\p{L})/gu, "$1")
		.replace(/::/g, ":")
		.replace(/\s+/g, " ")
		.trim();
}

function shorten(s: string): string {
	if (s.length <= MAX_QUOTE) return s;
	const cut = s.slice(0, MAX_QUOTE);
	return cut.slice(0, Math.max(cut.lastIndexOf(" "), MAX_QUOTE - 40)).replace(/[\s,;:–-]+$/, "") + " …";
}

/**
 * Gratitude in one daily note: sentences with a word like "danke" or "grateful",
 * and the answers below a prompt such as "## Wofür bin ich dankbar?".
 */
export function findGratitude(text: string): string[] {
	if (!THANKS.test(text)) return [];
	const body = text
		.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
		.replace(/(`{3,}|~{3,})[\s\S]*?(\1|$)/g, "\n")
		.replace(/%%[\s\S]*?%%/g, " ");
	const out: string[] = [];
	let prompt = false;
	let answered = false;
	let gap = false;
	for (const raw of body.split(/\r?\n/)) {
		const line = raw.replace(/^(\s*>\s?)+/, "").replace(/^\[![^\]]*\][+-]?\s*/, "");
		const heading = /^\s*#{1,6}\s/.test(line);
		const item = plain(line.replace(/^\s*#{1,6}\s+/, "").replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[.\]\s*)?/, ""));
		if (!item) {
			if (!raw.trim()) gap = true;
			continue;
		}
		// after an answer and an empty line only further list items still belong to the prompt
		if (prompt && answered && gap && !/^\s*(?:[-*+]|\d+[.)])\s/.test(line)) prompt = false;
		gap = false;
		const hit = THANKS.test(item);
		if (heading || /[:?]$/.test(item)) {
			// a heading, question or label: asks for gratitude or ends the answers to the last one
			prompt = hit;
			answered = false;
			continue;
		}
		if (prompt && !NEGATED.test(item)) {
			answered = true;
			if (wordCount(item) >= 2) out.push(shorten(item));
			continue;
		}
		if (!hit) continue;
		for (const s of item.match(/[^.!?…]+(?:[.!?…]+|$)/g) ?? []) {
			const sentence = s.trim();
			if (THANKS.test(sentence) && !NEGATED.test(sentence) && !sentence.endsWith("?") && wordCount(sentence) >= 4) out.push(shorten(sentence));
		}
	}
	return out;
}

const key = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Up to three quotes from different days, spread over the year. Same notes, same quotes. */
function pickQuotes(inYear: NoteRecord[]): GratitudeQuote[] {
	const days = inYear.filter((r) => r.isDaily && r.thanks?.length).sort((a, b) => a.date.getTime() - b.date.getTime() || a.path.localeCompare(b.path));
	const seen = new Map<string, number>();
	for (const r of days) for (const k of new Set(r.thanks!.map(key))) seen.set(k, (seen.get(k) ?? 0) + 1);
	const used = new Set<string>();
	const all: GratitudeQuote[] = [];
	const score = (s: string) => (s.length >= 25 && s.length <= 160 ? 2 : s.length > 160 ? 1 : 0);
	for (const r of days) {
		const best = r.thanks!
			.filter((x) => (seen.get(key(x)) ?? 0) < TEMPLATE_REPEATS && !used.has(key(x)))
			.sort((a, b) => score(b) - score(a))[0];
		if (!best) continue;
		used.add(key(best));
		all.push({ path: r.path, text: best });
	}
	if (all.length <= 3) return all;
	const out: GratitudeQuote[] = [];
	for (let i = 0; i < 3; i++) {
		const part = all.slice(Math.floor((i * all.length) / 3), Math.floor(((i + 1) * all.length) / 3));
		out.push([...part].sort((a, b) => score(b.text) - score(a.text))[0]);
	}
	return out;
}

/**
 * People = person notes by the number of this year's notes that link to them.
 * `people` holds the paths of all person notes in the vault: they are often older than the year.
 */
export function computeGratitude(all: NoteRecord[], year: number, people: Set<string>): GratitudeStats {
	const inYear = all.filter((r) => r.date.getFullYear() === year);
	const count = new Map<string, number>();
	for (const r of inYear) for (const p of new Set(r.outLinks)) if (p !== r.path && people.has(p)) count.set(p, (count.get(p) ?? 0) + 1);
	const ranked: Ranked[] = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, c]) => ({ key: k, count: c }));
	return { people: ranked.slice(0, 5), quotes: pickQuotes(inYear) };
}

/** "People/@Anna Berg.md" → "Anna Berg" */
export const personName = (path: string) => (path.split("/").pop() ?? path).replace(/\.md$/, "").replace(/^@\s?/, "");

/**
 * The questions near the end of the note, left empty to be filled in right there.
 * Plain headings and checkboxes, no callout: that is the easiest place to type in Obsidian.
 */
export function answerBlock(t: Strings, year: number): string {
	const k = t.th;
	const q = (head: string) => [`### ${head}`, "", "", ""];
	return [
		`## ${k.answersH}`,
		"",
		`<span class="ow-fill-hint">${k.answersHint}</span>`,
		"",
		...q(k.qThankful),
		...q(k.qWho),
		...q(k.qOutlook(year + 1)),
		`### ${k.againH}`,
		"",
		k.againQ(year),
		"",
		`- [ ] ${k.relive(year + 1)}`,
		`- [ ] ${k.restart(year + 1)}`,
		"",
	].join("\n");
}

/** Wording of earlier versions, so untouched questions in an old recap are still recognised as untouched. */
const OLD_WORDING: [string, string][] = [
	["### Relive or restart?", "### Nochmal erleben oder neu starten?"],
	["Würdest du {y} nochmal erleben oder lieber neu starten?", "Wie blickst du auf {y}?"],
];
const modern = (s: string, year: number) => {
	const old = OLD_WORDING.map(([a, b]) => [a, b].map((x) => x.replace("{y}", String(year))));
	return s.includes(old[1][0]) ? old.reduce((x, [a, b]) => x.replace(a, b), s) : s;
};

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** Start of the part the user fills in: its heading, or the first question if that heading was removed. -1 = none. */
function answersStart(md: string, year: number): number {
	const all = Object.values(STRINGS).map((t) => t.th);
	const find = (heads: string[]) => {
		let pos = 0;
		for (const line of md.split("\n")) {
			if (heads.includes(line.trim())) return pos;
			pos += line.length + 1;
		}
		return -1;
	};
	const main = find(all.map((k) => `## ${k.answersH}`));
	return main >= 0 ? main : find(all.flatMap((k) => [k.qThankful, k.qWho, k.qOutlook(year + 1), k.againH].map((h) => `### ${h}`)));
}

/** Cuts "How this was counted" (the folded callout below the answers) out of a text. */
function withoutInfo(s: string): { text: string; info: string; at: number } {
	const m = /^> \[!wrapped-info\].*(?:\n>.*)*\n?/m.exec(s);
	return m ? { text: s.slice(0, m.index) + s.slice(m.index + m[0].length), info: m[0].trimEnd(), at: m.index } : { text: s, info: "", at: s.length };
}

/**
 * Creating the recap again rewrites everything except the user's own answers.
 * Once something was changed below "Your answers", that part is carried over exactly as it is
 * (also text added below "How this was counted"), even if the page is now switched off or the
 * language changed. Untouched questions are simply replaced.
 */
export function keepAnswers(oldMd: string, newMd: string, year: number): string {
	const from = answersStart(oldMd, year);
	if (from < 0) return newMd;
	const mine = modern(withoutInfo(oldMd.slice(from)).text, year).trimEnd();
	if (Object.values(STRINGS).some((t) => squash(answerBlock(t, year)) === squash(mine))) return newMd;
	const start = answersStart(newMd, year);
	const end = withoutInfo(newMd);
	const head = newMd.slice(0, start < 0 ? end.at : start).trimEnd();
	return [head, mine, end.info].filter(Boolean).join("\n\n");
}
