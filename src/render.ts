import { Strings } from "./i18n";
import { argmax, CARD_MAX } from "./stats";
import { GoalCheck, ResMetric } from "./goals";
import { Lang, PersonaId, YearStats } from "./types";

export interface RenderOptions {
	lang: Lang;
	t: Strings;
	scopeLabel: string;
	createdAt: Date;
	dailyMode: "auto" | "on" | "off";
	dailyFolder: string;
	/** daily notes found in scope (all years) */
	dailyCount: number;
	/** last year's goals, checked against this year */
	goalReview?: { year: number; checks: GoalCheck[] } | null;
	/** file name of the generated share card, embedded near the end */
	shareImage?: string | null;
	/** false = write links that don't create graph lines */
	showInGraph?: boolean;
	vaultName?: string;
}

/**
 * Link style, set per render. "wiki" = normal [[links]] (recap shows up in the graph with lines to every note).
 * "uri" = obsidian:// links: still clickable, but Obsidian doesn't count them as links, so no graph lines (D23).
 */
let linkMode: { mode: "wiki" | "uri"; vault: string } = { mode: "wiki", vault: "" };
const link = (path: string) => {
	const noExt = path.replace(/\.md$/, "");
	const name = noExt.split("/").pop() ?? noExt;
	if (linkMode.mode === "uri") {
		const label = name.replace(/([[\]])/g, "\\$1");
		return `[${label}](obsidian://open?vault=${encodeURIComponent(linkMode.vault)}&file=${encodeURIComponent(noExt)})`;
	}
	return noExt === name ? `[[${name}]]` : `[[${noExt}|${name}]]`;
};

/** Deterministic variant pick so re-running gives the same text for the same year. */
const pick = <T>(arr: T[], seed: number): T => arr[Math.abs(seed) % arr.length];

const bar = (v: number, max: number, width = 16) => {
	if (max <= 0) return "";
	const n = Math.round((v / max) * width);
	return "█".repeat(n) || (v > 0 ? "▏" : "");
};

function callout(type: string, title: string, lines: string[], fold = ""): string {
	return [`> [!${type}]${fold} ${title}`, ...lines.map((l) => (l ? `> ${l}` : ">"))].join("\n");
}

export function renderRecap(s: YearStats, prev: YearStats | null, o: RenderOptions): string {
	linkMode = { mode: o.showInGraph === false ? "uri" : "wiki", vault: o.vaultName ?? "" };
	const { t, lang } = o;
	const fmt = (n: number, digits = 0) => n.toLocaleString(lang === "de" ? "de-DE" : "en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });
	const pct = (x: number) => `${Math.round(x * 100)} %`.replace(" %", lang === "de" ? " %" : "%");
	const dateFmt = (k: string) => new Date(k + "T12:00:00").toLocaleDateString(lang === "de" ? "de-DE" : "en-US", { day: "numeric", month: "long" });
	const seed = s.year;
	const out: string[] = [];

	out.push("---", "cssclasses:", "  - obsidian-wrapped", `wrapped-year: ${s.year}`, `wrapped-created: ${o.createdAt.toISOString().slice(0, 10)}`, "---", "");

	if (s.notes === 0) {
		out.push(callout("wrapped-hero", t.title(s.year), ["", t.empty(s.year)]));
		return out.join("\n");
	}

	// HERO
	out.push(
		callout("wrapped-hero", t.title(s.year), [
			"",
			`# ${s.year}`,
			"",
			t.heroLine(fmt(s.notes), fmt(s.words), fmt(s.activeDays)),
		]),
		"",
	);

	// STAT GRID (four big numbers, styled as tiles by styles.css)
	out.push(
		callout("wrapped-stats", "", [
			`- **${fmt(s.notes)}** ${t.notesLabel}`,
			`- **${fmt(s.words)}** ${t.wordsLabel}`,
			`- **${fmt(s.links)}** ${t.linksLabel}`,
			`- **${fmt(s.tagsUsed)}** ${t.tagsLabel}`,
		]),
		"",
	);

	// WRITING
	const w: string[] = [pick(t.writing, seed)(fmt(s.notes), fmt(s.words), fmt(s.avgWords))];
	if (s.longestNote && s.longestNote.words > 0) w.push("", t.longest(link(s.longestNote.path), fmt(s.longestNote.words)));
	if (s.firstNote && s.lastNote && s.firstNote !== s.lastNote) w.push("", t.firstLast(link(s.firstNote), link(s.lastNote)));
	if (s.edited > 0) w.push("", t.edited(fmt(s.edited)));
	out.push(callout("wrapped-pink", t.sWriting, w), "");

	// NETWORK
	const n: string[] = [pick(t.network, seed + 1)(fmt(s.links), fmt(s.linksPerNote, 1))];
	if (s.mostLinked) n.push("", t.mostLinked(link(s.mostLinked.path), fmt(s.mostLinked.count)));
	if (s.hubNote && s.hubNote.path !== s.mostLinked?.path) n.push("", t.hub(link(s.hubNote.path), fmt(s.hubNote.count)));
	if (s.orphans > 0) {
		const ex = s.orphanExamples.length ? ` (${s.orphanExamples.map(link).join(", ")}${s.orphans > s.orphanExamples.length ? ", …" : ""})` : "";
		n.push("", t.orphans(fmt(s.orphans), ex));
	} else n.push("", t.noOrphans);
	out.push(callout("wrapped-yellow", t.sNetwork, n), "");

	// TAGS & FOLDERS
	const tg: string[] = [];
	if (s.tagsUsed > 0) {
		tg.push(t.tagsIntro(fmt(s.tagsUsed)));
		tg.push("", t.topTags, "");
		s.topTags.slice(0, 3).forEach((x, i) => tg.push(`${i + 1}. #${x.key} · ${t.tagNotes(fmt(x.count))}`));
		if (s.newTags.length) tg.push("", t.newTags(fmt(s.newTags.length), s.newTags.slice(0, 5).map((x) => `#${x}`).join(", ")));
	} else tg.push(t.noTags);
	if (s.topFolders.length > 1) tg.push("", t.topFolders(s.topFolders.slice(0, 3).map((f) => `**${f.key}** (${fmt(f.count)})`).join(", ")));
	out.push(callout("wrapped-green", t.sTags, tg), "");

	// RHYTHM
	const r: string[] = [];
	const m = argmax(s.months);
	if (m >= 0) r.push(t.month(t.months[m], fmt(s.months[m])));
	const wd = argmax(s.weekdays);
	if (wd >= 0) r.push("", t.weekday(t.weekdays[wd]));
	if (s.hours) {
		// 3-hour window with most notes
		let best = 0;
		let bestStart = 0;
		for (let h = 0; h < 24; h++) {
			const sum = s.hours[h] + s.hours[(h + 1) % 24] + s.hours[(h + 2) % 24];
			if (sum > best) {
				best = sum;
				bestStart = h;
			}
		}
		const mid = (bestStart + 1) % 24;
		// Keep the label consistent with the persona (which uses night/early shares)
		const label =
			s.persona === "nightowl" ? t.hourLabels.night
			: s.persona === "earlybird" ? t.hourLabels.morning
			: mid >= 22 || mid < 5 ? t.hourLabels.night
			: mid < 10 ? t.hourLabels.morning
			: mid < 18 ? t.hourLabels.day
			: t.hourLabels.evening;
		const range = lang === "de" ? `${bestStart}–${(bestStart + 3) % 24}` : `${bestStart}:00–${(bestStart + 3) % 24}:00`;
		r.push("", t.hour(range, label));
	}
	if (s.longestStreak.days >= 2) r.push("", t.streak(fmt(s.longestStreak.days), dateFmt(s.longestStreak.start), dateFmt(s.longestStreak.end)));
	if (s.busiestDay && s.busiestDay.count > 1) r.push("", t.busiest(dateFmt(s.busiestDay.day), fmt(s.busiestDay.count)));
	const maxM = Math.max(...s.months);
	r.push("", "| | | |", "|---|---|--:|");
	s.months.forEach((v, i) => r.push(`| ${t.months[i].slice(0, 3)} | ${bar(v, maxM)} | ${fmt(v)} |`));
	out.push(callout("wrapped-orange", t.sRhythm, r), "");

	// YOUR YEAR IN NOTES: index cards (own design, D24). Hidden when dates look like a sync artefact.
	if (!s.suspiciousDates) {
		const m = t.moments;
		const range = (a: string, b: string) => (a === b ? dateFmt(a) : `${dateFmt(a)} – ${dateFmt(b)}`);
		const cards: string[] = [];
		if (s.firstNote && s.firstNoteDay) cards.push(`- **${m.firstH}**<br><span class="ow-ic-date">${dateFmt(s.firstNoteDay)}</span><br>${m.first(link(s.firstNote))}`);
		if (s.busiestDay && s.busiestDay.count > 1) cards.push(`- **${m.bigH}**<br><span class="ow-ic-date">${dateFmt(s.busiestDay.day)}</span><br>${m.big(fmt(s.busiestDay.count), s.busiestDayNote ? link(s.busiestDayNote) : null)}`);
		if (s.longestStreak.days >= 2) cards.push(`- **${m.rollH}**<br><span class="ow-ic-date">${range(s.longestStreak.start, s.longestStreak.end)}</span><br>${m.roll(fmt(s.longestStreak.days), s.streakFirstNote ? link(s.streakFirstNote) : null)}`);
		if (s.longestPause) cards.push(`- **${m.quietH}**<br><span class="ow-ic-date">${range(s.longestPause.start, s.longestPause.end)}</span><br>${m.quiet(fmt(s.longestPause.days))}`);
		if (cards.length >= 2) out.push(callout("wrapped-moments", m.title, cards), "");
	}

	// DAILY NOTES (only if detected/used)
	if (s.daily) {
		out.push(callout("wrapped-blue", t.sDaily, [t.dailyLine(fmt(s.daily.count), pct(s.daily.share), fmt(s.daily.streak))]), "");
	}

	// PERSONA
	const p = t.personas[s.persona];
	out.push(callout("wrapped-card", "", [personaCard(s, t, lang)]), "");

	// COMPARISON
	if (prev) {
		const c: string[] = [];
		if (prev.notes === 0) c.push(t.compareNone(prev.year));
		else {
			const delta = (now: number, before: number) => {
				if (before === 0) return "+∞";
				const d = (now - before) / before;
				if (Math.abs(d) < 0.005) return "±0";
				return `${d >= 0 ? "▲ +" : "▼ −"}${pct(Math.abs(d))}`;
			};
			const rows: [string, number, number][] = [
				[t.notesLabel, s.notes, prev.notes],
				[t.wordsLabel, s.words, prev.words],
				[t.linksLabel, s.links, prev.links],
				[t.tagsLabel, s.tagsUsed, prev.tagsUsed],
			];
			// Paired bars (last year thin/grey, this year thick/colour), drawn by styles.css
			c.push(`<div class="ow-legend"><span class="ow-key ow-key-prev"></span> ${prev.year} <span class="ow-key ow-key-now"></span> ${s.year}</div>`);
			c.push("");
			rows.forEach(([label, a, b]) => {
				const max = Math.max(a, b) || 1;
				const up = a >= b;
				c.push(
					`<div class="ow-cmp"><div class="ow-cmp-head"><span>${label}</span><span class="${up ? "ow-up" : "ow-down"}">${delta(a, b)}</span></div>` +
						`<div class="ow-bar ow-bar-prev" style="width:${Math.round((b / max) * 100)}%"></div>` +
						`<div class="ow-bar ow-bar-now" style="width:${Math.round((a / max) * 100)}%"></div>` +
						`<div class="ow-cmp-nums">${fmt(b)} → ${fmt(a)}</div></div>`,
				);
				c.push("");
			});
			if (prev.persona !== s.persona) {
				const pp = t.personas[prev.persona];
				c.push("", `${pp.emoji} ${pp.name} → ${p.emoji} ${p.name}`);
			}
		}
		out.push(callout("wrapped-cyan", t.sCompare(prev.year), c), "");
	}

	// Goals review + takeaways come last (Joli, 11.12.2026)
	// LAST YEAR'S GOALS
	if (o.goalReview && o.goalReview.checks.length) {
		const g = o.goalReview;
		const rows = g.checks.map(
			(c) => `<div class="ow-goal ${c.reached ? "ow-goal-yes" : "ow-goal-no"}"><span class="ow-goal-chip">${c.reached ? "✓ " + t.gl.reached : "○ " + t.gl.notYet}</span><div><b>${esc(c.label)}</b><div class="ow-goal-detail">${esc(c.detail)}</div></div></div>`,
		);
		out.push(callout("wrapped-goals", t.gl.title(g.year), rows.flatMap((r, i) => (i ? ["", r] : [r]))), "");
	}

	// TAKEAWAYS (rule-based, PROZESS-LOG §9: 2,3,4,5,6,7)
	{
		const ins = s.insights;
		const next = s.year + 1;
		const k = t.tk;
		const parts: string[][] = [];
		if (ins.stubs.length) parts.push([`#### ${k.stubsH}`, k.stubs(fmt(ins.stubCount)), ...ins.stubs.map((x) => `- ${k.stubItem(link(x.path), fmt(x.words), x.backlinks)}`)]);
		if (ins.treasures.length) parts.push([`#### ${k.treasuresH}`, k.treasures, ...ins.treasures.map((x) => `- ${k.treasureItem(link(x.path), fmt(x.words), fmt(x.months))}`)]);
		if (ins.noOverview.length) parts.push([`#### ${k.overviewH}`, ...ins.noOverview.flatMap((x, i) => (i ? ["", k.overview(x.tag, fmt(x.notes))] : [k.overview(x.tag, fmt(x.notes))]))]);
		const ab: string[] = [];
		if (ins.lonelyTags.length) ab.push(k.lonely(fmt(ins.lonelyTags.length), ins.lonelyTags.slice(0, 3).map((x) => `#${x}`).join(", ")));
		ins.lookalikeTags.forEach(([a, b]) => ab.push(k.lookalike(a, b)));
		if (ab.length) parts.push([`#### ${k.abandonedH}`, ...ab.flatMap((x, i) => (i ? ["", x] : [x]))]);
		if (ins.slot) {
			const h = ins.slot.hourStart;
			const range = h == null ? null : lang === "de" ? `${h} und ${(h + 3) % 24}` : `${h}:00 and ${(h + 3) % 24}:00`;
			parts.push([`#### ${k.slotH}`, k.slot(t.weekdays[ins.slot.weekday] + (lang === "en" ? "s" : ""), range)]);
		}
		if (parts.length) {
			const lines: string[] = [];
			// Each takeaway = its own nested callout card (Joli: "als drei verschiedene sehen")
			parts.forEach((p, i) => {
				if (i) lines.push("");
				const [head, ...rest] = p;
				lines.push(`> [!wrapped-tk] ${head.replace(/^#### /, "")}`, ...rest.map((l) => (l ? `> ${l}` : ">")));
			});
			out.push(callout("wrapped-next", k.title(next), lines), "");
		}
	}

	// SHARE CARD (optional image)
	if (o.shareImage) out.push(callout("wrapped-share", t.share.title, [`![[${o.shareImage}|420]]`]), "");

	// HINTS (folded)
	const h: string[] = [];
	const origins = Object.entries(s.dateOrigins)
		.sort((a, b) => b[1] - a[1])
		.map(([k, v]) => `${t.originNames[k] ?? k} (${fmt(v)})`)
		.join(", ");
	h.push(t.hintOrigins(origins));
	h.push("");
	if (o.dailyMode === "off") h.push(t.hintDailyDisabled);
	else if (o.dailyCount > 0) h.push(t.hintDailyOn(fmt(s.daily?.count ?? 0), o.dailyFolder ? t.hintDailyHow.folder(o.dailyFolder) : o.dailyMode === "on" ? t.hintDailyHow.on : t.hintDailyHow.auto));
	else h.push(t.hintDailyOff);
	h.push("", o.dailyMode !== "off" && o.dailyCount > 0 ? t.hintNonDaily : t.hintAll);
	if (s.suspiciousDates) h.push("", t.hintSync(dateFmt(s.suspiciousDates.day), pct(s.suspiciousDates.share)));
	h.push("", t.typesTitle, "", ...t.types.map((x) => `- ${x}`));
	h.push("", t.support);
	h.push("", t.footer(o.createdAt.toLocaleDateString(lang === "de" ? "de-DE" : "en-US"), o.scopeLabel));
	out.push(callout("wrapped-info", t.sHints, h, s.suspiciousDates ? "+" : "-"), "");

	return out.join("\n");
}


const PERSONA_ORDER: PersonaId[] = ["networker", "deepdiver", "curator", "journaler", "allrounder"];

export function fmtMetricFactory(lang: Lang) {
	const loc = lang === "de" ? "de-DE" : "en-US";
	return (m: ResMetric, v: number) =>
		m === "orphanShare"
			? `${Math.round(v * 100)}${lang === "de" ? " %" : "%"}`
			: v.toLocaleString(loc, { maximumFractionDigits: m === "linksPerNote" ? 1 : 0, minimumFractionDigits: m === "linksPerNote" ? 1 : 0 });
}

const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Collectible card for the persona: one HTML block, styled by styles.css (.ow-tc). */
function personaCard(s: YearStats, t: Strings, lang: Lang): string {
	const p = t.personas[s.persona];
	const loc = lang === "de" ? "de-DE" : "en-US";
	const meter = (label: string, v: number, max: number, shown: string) =>
		`<div class="ow-tc-stat"><span>${label}</span><div class="ow-tc-meter"><i style="width:${Math.max(4, Math.min(100, Math.round((v / max) * 100)))}%"></i></div><b>${shown}</b></div>`;
	const idx = PERSONA_ORDER.indexOf(s.persona) + 1;
	return (
		`<div class="ow-tc ow-tc-${s.persona}">` +
		`<div class="ow-tc-head"><span class="ow-tc-name">${esc(p.name)}</span><span class="ow-tc-lvl">${t.card.level} ${s.notes.toLocaleString(loc)}</span></div>` +
		`<div class="ow-tc-art"><span class="ow-tc-emoji">${p.emoji}</span></div>` +
		`<div class="ow-tc-type">${esc(t.card.type(s.year))}</div>` +
		`<div class="ow-tc-text">${esc(p.text)}</div>` +
		`<div class="ow-tc-stats">` +
		meter(t.card.connection, s.linksPerNote, CARD_MAX.connection, s.linksPerNote.toLocaleString(loc, { maximumFractionDigits: 1, minimumFractionDigits: 1 })) +
		meter(t.card.depth, s.avgWords, CARD_MAX.depth, s.avgWords.toLocaleString(loc)) +
		meter(t.card.range, s.tagsUsed, CARD_MAX.range, s.tagsUsed.toLocaleString(loc)) +
		meter(t.card.rhythm, s.activeDays, CARD_MAX.rhythm, s.activeDays.toLocaleString(loc)) +
		`</div>` +
		`<div class="ow-tc-foot"><span>${t.card.no(idx, PERSONA_ORDER.length)}</span><span>Vault Wrapped ${s.year}</span></div>` +
		`</div>`
	);
}
