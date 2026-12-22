/**
 * Developer mode: a recap for people who write code in Obsidian.
 * Pure functions only. Reads the note text that main.ts already loads; nothing here runs code from notes.
 */
import { blockRole, codeRole, codeStyle } from "./roles";
import { CodeInfo, CodeStats, NoteRecord, Ranked, RoleId } from "./types";

/** Fenced blocks that are plugin queries or layout, not code someone wrote. */
const NOT_CODE = new Set(["tasks", "query", "button", "chart", "kanban", "base", "bases", "leaflet", "calendar", "timeline", "excalidraw", "embed", "meta-bind", "meta-bind-button", "contributiongraph", "heatmap"]);

/** Common short names, so ```js and ```javascript count as one language. */
const ALIASES: Record<string, string> = {
	js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript", node: "javascript",
	ts: "typescript", tsx: "typescript",
	py: "python", python3: "python", py3: "python", ipython: "python",
	sh: "shell", bash: "shell", zsh: "shell", fish: "shell", console: "shell", terminal: "shell", shellscript: "shell", shell: "shell",
	ps: "powershell", ps1: "powershell", pwsh: "powershell",
	yml: "yaml", md: "markdown", rb: "ruby", rs: "rust", golang: "go", kt: "kotlin", kts: "kotlin",
	"c++": "cpp", cc: "cpp", hpp: "cpp", cxx: "cpp", "c#": "csharp", cs: "csharp", "f#": "fsharp",
	htm: "html", xhtml: "html", xml: "xml", svg: "xml", tex: "latex", psql: "sql", mysql: "sql", postgresql: "sql", sqlite: "sql", plsql: "sql",
	dockerfile: "docker", docker: "docker", tf: "terraform", hcl: "terraform", objc: "objective-c", "objective-c": "objective-c",
	vim: "vim", viml: "vim", el: "elisp", "emacs-lisp": "elisp", clj: "clojure", ex: "elixir", exs: "elixir", erl: "erlang", hs: "haskell", ml: "ocaml", pl: "perl", r: "r", jl: "julia",
	jsonc: "json", json5: "json", ini: "ini", toml: "toml", conf: "ini", cfg: "ini", scss: "css", sass: "css", less: "css",
};

/** Display names for the most common languages; everything else is shown as written. */
export const LANG_NAMES: Record<string, string> = {
	javascript: "JavaScript", typescript: "TypeScript", python: "Python", shell: "Shell", powershell: "PowerShell", yaml: "YAML", json: "JSON",
	markdown: "Markdown", ruby: "Ruby", rust: "Rust", go: "Go", kotlin: "Kotlin", cpp: "C++", c: "C", csharp: "C#", fsharp: "F#", java: "Java",
	html: "HTML", css: "CSS", xml: "XML", latex: "LaTeX", sql: "SQL", docker: "Dockerfile", terraform: "Terraform", "objective-c": "Objective-C",
	swift: "Swift", php: "PHP", lua: "Lua", dart: "Dart", scala: "Scala", haskell: "Haskell", elixir: "Elixir", erlang: "Erlang", clojure: "Clojure",
	elisp: "Emacs Lisp", vim: "Vim script", perl: "Perl", r: "R", julia: "Julia", ocaml: "OCaml", zig: "Zig", nix: "Nix", graphql: "GraphQL",
	dataview: "Dataview", dataviewjs: "DataviewJS", mermaid: "Mermaid", regex: "Regex", toml: "TOML", ini: "INI", diff: "Diff", http: "HTTP", vue: "Vue", svelte: "Svelte",
	text: "Text", plaintext: "Text",
};

export const langName = (key: string) => LANG_NAMES[key] ?? key;

/** "unlabeled" = a block without a language after the backticks. */
export const UNLABELED = "";

export function normLang(raw: string): string {
	const l = raw.trim().toLowerCase().replace(/^\{\.?|\}$/g, "").replace(/^language-/, "");
	if (!l) return UNLABELED;
	if (l === "txt" || l === "plain" || l === "plaintext") return "text";
	return ALIASES[l] ?? l;
}

/** Lines of a block that are searched for typical words. */
const ROLE_LINES = 60;

const isNotCode = (lang: string) => NOT_CODE.has(lang) || lang.startsWith("ad-") || lang.startsWith("meta-bind");

/**
 * Counts fenced code blocks (``` and ~~~, also inside callouts and lists), their lines, languages and inline `code`.
 * Returns null when the note has no code at all, so notes without code cost nothing.
 */
export function analyzeCode(text: string): CodeInfo | null {
	if (text.indexOf("`") < 0 && text.indexOf("~~~") < 0) return null;
	const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
	const lines = body.split(/\r?\n/);
	const info: CodeInfo = { blocks: 0, lines: 0, langs: {}, langLines: {}, unlabeled: 0, inline: 0, longest: 0, roles: {} };
	let fence: { ch: string; len: number; lang: string; lines: number; text: string[] } | null = null;
	const count = (f: { lang: string; lines: number; text: string[] }) => {
		if (isNotCode(f.lang)) return;
		info.blocks++;
		info.lines += f.lines;
		info.langs[f.lang] = (info.langs[f.lang] ?? 0) + 1;
		info.langLines[f.lang] = (info.langLines[f.lang] ?? 0) + f.lines;
		if (f.lang === UNLABELED) info.unlabeled++;
		if (f.lines > info.longest) info.longest = f.lines;
		const role = blockRole(f.lang, f.text.join("\n"));
		if (role) info.roles[role] = (info.roles[role] ?? 0) + 1;
	};
	for (const raw of lines) {
		// callout and blockquote prefixes ("> ", "> > ") and list indentation
		const line = raw.replace(/^(\s*>\s?)+/, "");
		if (fence) {
			const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
			if (close && close[1][0] === fence.ch && close[1].length >= fence.len) {
				count(fence);
				fence = null;
			} else if (line.trim()) {
				fence.lines++;
				// the start of a block is enough to recognise its role
				if (fence.text.length < ROLE_LINES) fence.text.push(line.slice(0, 300));
			}
			continue;
		}
		const open = line.match(/^\s*(`{3,}|~{3,})\s*([^\s`]*)/);
		if (open && !(open[1][0] === "`" && line.slice(line.indexOf(open[1]) + open[1].length).includes("`"))) {
			fence = { ch: open[1][0], len: open[1].length, lang: normLang(open[2] ?? ""), lines: 0, text: [] };
			continue;
		}
		const m = line.match(/(^|[^`])`[^`\n]+`(?!`)/g);
		if (m) info.inline += m.length;
	}
	// An unclosed fence runs to the end of the note (that is how Obsidian shows it too)
	if (fence && fence.lines > 0) count(fence);
	return info.blocks || info.inline ? info : null;
}

/** Card scales for the code type: a bar is full at these values. */
export const CODE_MAX = { langs: 8, length: 40, explain: 150 };

const nameOf = (p: string) => (p.split("/").pop() ?? p).replace(/\.md$/, "").toLowerCase();

/** Code stats for one year. `all` = every note in scope (all years), for "new languages" and the overview check. */
export function computeCode(all: NoteRecord[], year: number): CodeStats {
	const inYear = all.filter((r) => r.date.getFullYear() === year);
	const withCode = inYear.filter((r) => r.code && r.code.blocks > 0);
	const langBlocks = new Map<string, number>();
	const langNotes = new Map<string, Set<string>>();
	const langLines = new Map<string, number>();
	let blocks = 0, lines = 0, unlabeled = 0, inline = 0, wordsAround = 0;
	let longest: CodeStats["longest"] = null;
	const months = new Array<number>(12).fill(0);
	const roles: Partial<Record<RoleId, number>> = {};
	for (const r of inYear) {
		const c = r.code;
		if (!c) continue;
		inline += c.inline;
		if (!c.blocks) continue;
		blocks += c.blocks;
		lines += c.lines;
		unlabeled += c.unlabeled;
		wordsAround += r.words;
		months[r.date.getMonth()] += c.blocks;
		for (const [k, n] of Object.entries(c.roles) as [RoleId, number][]) roles[k] = (roles[k] ?? 0) + n;
		if (!longest || c.longest > longest.lines) {
			const lang = Object.entries(c.langLines).sort((a, b) => b[1] - a[1])[0]?.[0] ?? UNLABELED;
			longest = { path: r.path, lines: c.longest, lang };
		}
		for (const [l, n] of Object.entries(c.langs)) {
			if (l === UNLABELED) continue;
			langBlocks.set(l, (langBlocks.get(l) ?? 0) + n);
			langLines.set(l, (langLines.get(l) ?? 0) + (c.langLines[l] ?? 0));
			if (!langNotes.has(l)) langNotes.set(l, new Set());
			langNotes.get(l)!.add(r.path);
		}
	}
	const langs: Ranked[] = [...langBlocks.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([key, count]) => ({ key, count }));
	const labeled = blocks - unlabeled;
	const topShare = langs.length && labeled ? langs[0].count / labeled : 0;

	// languages never used in an earlier year (only when there is code history)
	const earlierLangs = new Set<string>();
	let earlierCode = false;
	for (const r of all) if (r.date.getFullYear() < year && r.code?.blocks) {
		earlierCode = true;
		for (const l of Object.keys(r.code.langs)) earlierLangs.add(l);
	}
	const newLangs = earlierCode ? langs.map((l) => l.key).filter((l) => !earlierLangs.has(l)) : [];

	// Takeaway: code with (almost) no words around it
	const bare = withCode
		.filter((r) => r.words < 25)
		.sort((a, b) => (b.code!.lines - a.code!.lines) || a.path.localeCompare(b.path))
		.map((r) => r.path);

	// Takeaway: a language with ≥ 5 notes, but no note named like it and none that links to half of them
	const names = new Set(all.map((r) => nameOf(r.path)));
	let noOverview: CodeStats["noOverview"] = null;
	for (const { key } of langs) {
		const notes = langNotes.get(key)!;
		if (notes.size < 5) continue;
		const disp = langName(key).toLowerCase();
		const named = [...names].some((n) => n === key || n === disp || n.startsWith(disp + " ") || n.startsWith(key + " ") || n.endsWith(" " + disp));
		const hub = all.some((r) => r.outLinks.filter((l) => notes.has(l)).length >= notes.size / 2);
		if (!named && !hub) {
			noOverview = { lang: key, notes: notes.size };
			break;
		}
	}

	const avgLines = blocks ? lines / blocks : 0;
	const wordsPerBlock = blocks ? wordsAround / blocks : 0;
	return {
		year,
		notes: inYear.length,
		codeNotes: withCode.length,
		blocks,
		lines,
		inline,
		inlineNotes: inYear.filter((r) => (r.code?.inline ?? 0) > 0).length,
		unlabeled,
		langs,
		langLines: Object.fromEntries(langLines),
		topShare,
		newLangs,
		longest,
		months,
		avgLines,
		wordsPerBlock,
		bare: bare.slice(0, 3),
		bareCount: bare.length,
		noOverview,
		roles: (Object.entries(roles) as [RoleId, number][]).map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)),
		type: codeRole(roles),
		style: codeStyle(avgLines, wordsPerBlock),
	};
}
