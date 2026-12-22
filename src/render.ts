import { Strings } from "./i18n";
import { argmax, CARD_MAX } from "./stats";
import { GoalCheck, ResMetric } from "./goals";
import { answerBlock, personName } from "./gratitude";
import { CodeStats, GratitudeStats, Lang, OtherFiles, PersonaId, RecapStyle, YearStats } from "./types";
import { CODE_MAX, langName, UNLABELED } from "./code";
import { TYPE_ORDER } from "./roles";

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
	/**
	 * Earlier years for the comparison, oldest first, only years with notes (0.1.5).
	 * Empty/missing = classic two-year view against `prev`.
	 */
	history?: YearStats[];
	/** non-Markdown files added in the year (same scope), shown as one line under "What you wrote" */
	otherFiles?: OtherFiles | null;
	/** Developer mode: code recap for this year (and last year for the comparison line) */
	code?: { stats: CodeStats; prev: CodeStats | null } | null;
	/** closing page "Gratitude & outlook"; null = switched off */
	gratitude?: GratitudeStats | null;
	/** developer mode off, but this many code blocks were found: hint to turn it on (0 = no hint) */
	codeHint?: number;
	/** look of the recap (default: pastel) */
	style?: RecapStyle;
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
	const style = o.style ?? "pastel";
	const typeOf = (id: PersonaId) => personaOf(id, t, style);

	out.push("---", "cssclasses:", "  - obsidian-wrapped", ...(style === "pastel" ? [] : [`  - ow-${style}`]), `wrapped-year: ${s.year}`, `wrapped-created: ${o.createdAt.toISOString().slice(0, 10)}`, "---", "");

	if (s.notes === 0) {
		out.push(callout("wrapped-hero", t.title(s.year), ["", t.empty(s.year)]));
		if (o.gratitude) out.push("", answerBlock(t, s.year));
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
	const of = o.otherFiles;
	if (of && of.total > 0) {
		const kinds = (["images", "pdfs", "canvas", "other"] as const).filter((k) => of[k] > 0);
		// breakdown says which kinds; skipped when everything is "other" (it would only repeat the total)
		const parts = kinds.length > 1 || kinds[0] !== "other" ? kinds.map((k) => t.otherFileKinds[k](fmt(of[k]), of[k] === 1)).join(", ") : "";
		w.push("", t.otherFiles(fmt(of.total), of.total === 1, parts));
	}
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
	// the strongest month is marked, so a design can highlight its row
	s.months.forEach((v, i) => r.push(`| ${i === m ? `<span class="ow-max">${t.months[i].slice(0, 3)}</span>` : t.months[i].slice(0, 3)} | ${bar(v, maxM)} | ${fmt(v)} |`));
	// Unreliable dates make this card wrong, so the warning belongs here ("How this was counted" is folded)
	if (s.suspiciousDates) r.push("", t.hintSync(dateFmt(s.suspiciousDates.day), pct(s.suspiciousDates.share)));
	out.push(callout("wrapped-orange", t.sRhythm, r), "");

	// DEVELOPER MODE: YOUR CODE YEAR
	const cs = o.code?.stats ?? null;
	if (cs) out.push(callout("wrapped-code", t.code.title(s.year), codeSection(cs, o.code?.prev ?? null, t, lang, fmt, pct)), "");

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
	const p = typeOf(s.persona);
	out.push(callout("wrapped-card", "", [cs?.type ? `<div class="ow-tc-row">${personaCard(s, t, lang, style)}${codeCard(cs, t, lang)}</div>` : personaCard(s, t, lang, style)]), "");

	// COMPARISON
	if (prev) {
		const c: string[] = [];
		// Earlier years with notes, oldest first. Falls back to last year alone (old behaviour).
		const older = (o.history ?? []).filter((h) => h.notes > 0 && h.year < s.year).sort((a, b) => a.year - b.year);
		const years = older.length ? older : prev.notes > 0 ? [prev] : [];
		const ref = years[years.length - 1];
		const delta = (now: number, before: number) => {
			if (before === 0) return "+∞";
			const d = (now - before) / before;
			if (Math.abs(d) < 0.005) return "±0";
			return `${d >= 0 ? "▲ +" : "▼ −"}${pct(Math.abs(d))}`;
		};
		type Metric = "notes" | "words" | "links" | "tagsUsed";
		const metrics: [string, Metric][] = [
			[t.notesLabel, "notes"],
			[t.wordsLabel, "words"],
			[t.linksLabel, "links"],
			[t.tagsLabel, "tagsUsed"],
		];
		if (!ref) c.push(t.compareNone(prev.year));
		else if (years.length === 1) {
			// Paired bars (last year thin/grey, this year thick/colour), drawn by styles.css
			c.push(`<div class="ow-legend"><span class="ow-key ow-key-prev"></span> ${ref.year} <span class="ow-key ow-key-now"></span> ${s.year}</div>`);
			c.push("");
			metrics.forEach(([label, k]) => {
				const a = s[k];
				const b = ref[k];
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
		} else {
			// Several years: one row per year (year · bar · number), this year last and in colour.
			// The change is measured against the most recent earlier year that has notes.
			const all = [...years, s];
			metrics.forEach(([label, k]) => {
				const a = s[k];
				const b = ref[k];
				const max = Math.max(...all.map((y) => y[k])) || 1;
				const best = years.every((y) => a > y[k]);
				const rows = all
					.map((y) => {
						const now = y === s;
						const w = Math.round((y[k] / max) * 100);
						return (
							`<div class="ow-yr${now ? " ow-yr-now" : ""}"><span class="ow-yr-label">${y.year}</span>` +
							`<span class="ow-yr-track"><span class="ow-bar ${now ? "ow-bar-now" : "ow-bar-prev"}" style="width:${w}%"></span></span>` +
							`<span class="ow-yr-num">${fmt(y[k])}</span></div>`
						);
					})
					.join("");
				c.push(
					`<div class="ow-cmp ow-cmp-multi"><div class="ow-cmp-head"><span>${label}${best ? ` <span class="ow-best">${t.cmpBest}</span>` : ""}</span>` +
						`<span class="${a >= b ? "ow-up" : "ow-down"}">${delta(a, b)} <span class="ow-vs">${t.cmpVs(ref.year)}</span></span></div>${rows}</div>`,
				);
				c.push("");
			});
		}
		if (ref) {
			// Persona path over the years, consecutive repeats merged: 🌱 2023 → 🕸️ 2025 → 📚 2026
			const path: { year: number; persona: PersonaId }[] = [];
			for (const y of [...years, s]) if (!path.length || path[path.length - 1].persona !== y.persona) path.push({ year: y.year, persona: y.persona });
			if (path.length > 1) {
				if (years.length === 1) {
					const pp = typeOf(ref.persona);
					c.push("", `${pp.emoji} ${pp.name} → ${p.emoji} ${p.name}`);
				} else c.push("", path.map((x, i) => `${typeOf(x.persona).emoji} ${typeOf(x.persona).name} (${i ? t.cmpSince(x.year) : x.year})`).join(" → "));
			}
		}
		const title = years.length > 1 ? t.sCompareRange(years[0].year, ref.year) : t.sCompare(ref ? ref.year : prev.year);
		out.push(callout("wrapped-cyan", title, c), "");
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
		// Developer mode: code takeaways first
		if (cs) {
			const kc = t.code.tk;
			if (cs.type) {
				const r = t.code.types_[cs.type];
				parts.push([`#### ${r.emoji} ${r.tipH}`, r.tip]);
			}
			if (cs.bareCount >= 2) parts.push([`#### ${kc.bareH}`, kc.bare(fmt(cs.bareCount)), ...cs.bare.map((x) => `- ${link(x)}`)]);
			if (cs.noOverview) parts.push([`#### ${kc.overviewH}`, kc.overview(langName(cs.noOverview.lang), fmt(cs.noOverview.notes))]);
			if (cs.unlabeled >= 3) parts.push([`#### ${kc.unlabeledH}`, kc.unlabeled(fmt(cs.unlabeled), cs.unlabeled === cs.blocks)]);
		}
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
	if (style === "horse") {
		// "🐯 Tiger · Networker: …" – same rules, with the animal in front
		h.push("", t.zodiac.typesTitle, "");
		PERSONA_ORDER.forEach((id, i) => {
			const z = t.zodiac.animals[id];
			h.push(`- ${z ? `${z.emoji} ${z.name} · ${t.types[i].replace(/^\S+\s/, "")}` : t.types[i]}`);
		});
	} else h.push("", t.typesTitle, "", ...t.types.map((x) => `- ${x}`));
	if (cs) h.push("", t.code.typesTitle, "", ...t.code.types.map((x) => `- ${x}`), "", t.code.stylesTitle, "", t.code.hintCounted);
	else if (o.codeHint) h.push("", t.code.hintTurnOn(fmt(o.codeHint)));
	if (o.gratitude) h.push("", t.th.hintCounted);
	h.push("", t.footer(o.createdAt.toLocaleDateString(lang === "de" ? "de-DE" : "en-US"), o.scopeLabel));
	// CLOSING PAGE: gratitude & outlook (optional), with the empty questions.
	if (o.gratitude) {
		const page = gratitudeSection(o.gratitude, s.year, o.dailyMode !== "off" && o.dailyCount > 0, t, fmt);
		if (page) out.push(page, "");
		out.push(answerBlock(t, s.year), "");
	}

	// "How this was counted" is always the last thing in the note, folded (see keepAnswers in gratitude.ts).
	out.push(callout("wrapped-info", t.sHints, h, "-"));

	return out.join("\n");
}


/** Name, emoji and text of a note-taker type. The "Red horse" design shows them as zodiac animals. */
function personaOf(id: PersonaId, t: Strings, style: RecapStyle) {
	const p = t.personas[id];
	const z = style === "horse" ? t.zodiac.animals[id] : undefined;
	return z ? { ...p, emoji: z.emoji, name: `${z.name} · ${p.name}` } : p;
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
function personaCard(s: YearStats, t: Strings, lang: Lang, style: RecapStyle): string {
	const p = personaOf(s.persona, t, style);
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

/** Text from a note as literal text: no accidental formatting, tags, links or HTML. */
const literal = (x: string) => x.replace(/[\\`*_[\]<>#$~=|%]/g, "\\$&");

/** Closing page: people of the year with a thank-you to send, and quotes from daily notes. Empty when there is neither. */
function gratitudeSection(g: GratitudeStats, year: number, hasDaily: boolean, t: Strings, fmt: (n: number) => string): string {
	const k = t.th;
	const parts: [string, string[]][] = [];
	if (g.people.length) {
		// "you keep showing up" has to be true: only people from at least two notes, otherwise just the first
		const often = g.people.slice(0, 3).filter((p) => p.count > 1);
		const names = (often.length ? often : g.people.slice(0, 1)).map((p) => literal(personName(p.key)));
		const top = g.people[0];
		parts.push([
			k.peopleH,
			[
				k.people(year),
				"",
				...g.people.map((p, i) => `${i + 1}. ${link(p.key)} · ${k.inNotes(fmt(p.count), p.count === 1)}`),
				"",
				`**${k.draftH}**`,
				"",
				`<span class="ow-draft">${names.length === 1 ? k.draftOne(names[0], fmt(top.count), top.count === 1, year) : k.draftMany(names, year)}</span>`,
			],
		]);
	}
	if (g.quotes.length) parts.push([k.quotesH, g.quotes.flatMap((q, i) => [...(i ? [""] : []), `${k.quote(literal(q.text))}<br><span class="ow-ic-date">${link(q.path)}</span>`])]);
	else if (hasDaily) parts.push([k.quotesH, [k.noQuotes]]);
	if (!parts.length) return "";
	const lines: string[] = [];
	parts.forEach(([head, body], i) => {
		if (i) lines.push("");
		lines.push(`> [!wrapped-tk] ${head}`, ...body.map((l) => (l ? `> ${l}` : ">")));
	});
	return callout("wrapped-thanks", k.title, lines);
}

/** Developer mode: the "Your code year" section (lines of one callout). */
function codeSection(c: CodeStats, prev: CodeStats | null, t: Strings, lang: Lang, fmt: (n: number, d?: number) => string, pct: (x: number) => string): string[] {
	const k = t.code;
	const out: string[] = [];
	if (c.blocks === 0) {
		out.push(k.none(c.year));
		if (c.inline > 0) out.push("", k.inline(fmt(c.inline), fmt(c.inlineNotes)));
		return out;
	}
	out.push(k.intro(fmt(c.codeNotes), fmt(c.notes), fmt(c.blocks), fmt(c.lines), pct(c.notes ? c.codeNotes / c.notes : 0)));
	if (c.langs.length) {
		out.push("", `**${k.langsH}**`, "");
		const top = c.langs.slice(0, 5);
		const max = top[0].count || 1;
		out.push(
			`<div class="ow-langs">` +
				top
					.map(
						(l) =>
							`<div class="ow-lang"><span class="ow-lang-name">${esc(langName(l.key))}</span>` +
					`<span class="ow-lang-track"><span class="ow-lang-bar" style="width:${Math.max(3, Math.round((l.count / max) * 100))}%"></span></span>` +
							`<span class="ow-lang-num">${fmt(l.count)}</span></div>`,
					)
					.join("") +
				`</div>`,
			"",
		);
		if (c.langs.length > 5) out.push(k.moreLangs(fmt(c.langs.length - 5)), "");
		out.push(k.main(langName(c.langs[0].key), pct(c.topShare)));
	}
	if (c.type) {
		const total = c.roles.reduce((a, r) => a + r.count, 0);
		out.push("", k.stack(c.roles.slice(0, 4).map((r) => `**${k.roles[r.key]}** ${pct(r.count / total)}`).join(" · ")));
	} else out.push("", k.noRole);
	out.push("", k.style(k.styles[c.style].name, k.styles[c.style].text));
	if (c.newLangs.length) out.push("", k.newLangs(c.newLangs.slice(0, 4).map((l) => `**${langName(l)}**`).join(", ")));
	if (c.longest && c.longest.lines >= 3) out.push("", k.longest(fmt(c.longest.lines), c.longest.lang === UNLABELED ? "" : langName(c.longest.lang), link(c.longest.path)));
	const m = argmax(c.months);
	if (m >= 0 && c.blocks >= 5) out.push("", k.month(t.months[m], fmt(c.months[m])));
	if (c.inline > 0) out.push("", k.inline(fmt(c.inline), fmt(c.inlineNotes)));
	if (prev && prev.blocks > 0) {
		const d = (c.blocks - prev.blocks) / prev.blocks;
		const delta = Math.abs(d) < 0.005 ? "±0" : `${d >= 0 ? "▲ +" : "▼ −"}${pct(Math.abs(d))}`;
		out.push("", k.compare(prev.year, fmt(prev.blocks), fmt(c.blocks), delta));
	}
	return out;
}

/** Developer mode: collectible card for the code type. Same frame as the note-taker card, no note names on it. */
function codeCard(c: CodeStats, t: Strings, lang: Lang): string {
	if (!c.type) return "";
	const p = t.code.types_[c.type];
	const k = t.code.card;
	const loc = lang === "de" ? "de-DE" : "en-US";
	const n = (v: number, d = 0) => v.toLocaleString(loc, { maximumFractionDigits: d, minimumFractionDigits: d });
	const meter = (label: string, v: number, max: number, shown: string) =>
		`<div class="ow-tc-stat"><span>${label}</span><div class="ow-tc-meter"><i style="width:${Math.max(4, Math.min(100, Math.round((v / max) * 100)))}%"></i></div><b>${shown}</b></div>`;
	const total = c.roles.reduce((a, r) => a + r.count, 0) || 1;
	const focus = (c.roles[0]?.count ?? 0) / total;
	return (
		`<div class="ow-tc ow-tc-code ow-tc-${c.type}">` +
		`<div class="ow-tc-head"><span class="ow-tc-name">${esc(p.name)}</span><span class="ow-tc-lvl">${t.card.level} ${n(c.blocks)}</span></div>` +
		`<div class="ow-tc-art"><span class="ow-tc-emoji">${p.emoji}</span></div>` +
		`<div class="ow-tc-type">${esc(k.type(t.code.styles[c.style].name))}</div>` +
		`<div class="ow-tc-text">${esc(p.text)}</div>` +
		`<div class="ow-tc-stats">` +
		meter(k.langs, c.langs.length, CODE_MAX.langs, n(c.langs.length)) +
		meter(k.focus, focus, 1, `${Math.round(focus * 100)}${lang === "de" ? " %" : "%"}`) +
		meter(k.length, c.avgLines, CODE_MAX.length, n(c.avgLines)) +
		meter(k.explain, c.wordsPerBlock, CODE_MAX.explain, n(c.wordsPerBlock)) +
		`</div>` +
		`<div class="ow-tc-foot"><span>${t.card.no(TYPE_ORDER.indexOf(c.type) + 1, TYPE_ORDER.length)}</span><span>Vault Wrapped ${c.year} · Dev</span></div>` +
		`</div>`
	);
}
