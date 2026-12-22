import { CodeStyleId, CodeTypeId, Lang, PersonaId, RoleId } from "./types";
import type { ResMetric } from "./goals";

export interface Strings {
	months: string[];
	weekdays: string[];
	title: (y: number) => string;
	heroLine: (notes: string, words: string, days: string) => string;
	notesLabel: string;
	wordsLabel: string;
	linksLabel: string;
	tagsLabel: string;
	// section titles
	sWriting: string;
	sNetwork: string;
	sTags: string;
	sRhythm: string;
	sDaily: string;
	sPersona: string;
	sCompare: (prev: number) => string;
	/** several earlier years: first and last of them */
	sCompareRange: (from: number, to: number) => string;
	/** delta label: change against this year */
	cmpVs: (y: number) => string;
	/** chip when this year beats every earlier year */
	cmpBest: string;
	/** persona path: type held from this year on */
	cmpSince: (y: number) => string;
	sHints: string;
	// sentence variants: each array is picked deterministically
	writing: ((n: string, w: string, avg: string) => string)[];
	longest: (link: string, w: string) => string;
	firstLast: (first: string, last: string) => string;
	edited: (n: string) => string;
	/** one line: non-Markdown files added this year; `parts` is the already formatted breakdown (may be empty) */
	otherFiles: (n: string, one: boolean, parts: string) => string;
	otherFileKinds: { images: (n: string, one: boolean) => string; pdfs: (n: string, one: boolean) => string; canvas: (n: string, one: boolean) => string; other: (n: string, one: boolean) => string };
	network: ((l: string, per: string) => string)[];
	mostLinked: (link: string, n: string) => string;
	hub: (link: string, n: string) => string;
	orphans: (n: string, ex: string) => string;
	noOrphans: string;
	tagsIntro: (n: string) => string;
	topTags: string;
	tagNotes: (n: string) => string;
	newTags: (n: string, list: string) => string;
	noTags: string;
	topFolders: (list: string) => string;
	month: (m: string, n: string) => string;
	weekday: (d: string) => string;
	hour: (range: string, label: string) => string;
	hourLabels: { night: string; morning: string; day: string; evening: string };
	streak: (n: string, start: string, end: string) => string;
	busiest: (day: string, n: string) => string;
	dailyLine: (n: string, share: string, streak: string) => string;
	personas: Record<PersonaId, { name: string; emoji: string; text: string }>;
	compareLine: (label: string, now: string, prev: string, delta: string) => string;
	compareNone: (prev: number) => string;
	more: string;
	less: string;
	hintSync: (day: string, share: string) => string;
	hintOrigins: (list: string) => string;
	hintDailyOn: (n: string, how: string) => string;
	hintDailyHow: { auto: string; on: string; folder: (f: string) => string };
	hintDailyOff: string;
	hintDailyDisabled: string;
	hintNonDaily: string;
	hintAll: string;
	originNames: Record<string, string>;
	empty: (y: number) => string;
	footer: (date: string, scope: string) => string;
	wholeVault: string;
	// Takeaways
	tk: {
		title: (next: number) => string;
		stubsH: string;
		stubs: (n: string) => string;
		stubItem: (link: string, w: string, b: number) => string;
		treasuresH: string;
		treasures: string;
		treasureItem: (link: string, w: string, m: string) => string;
		overviewH: string;
		overview: (tag: string, n: string) => string;
		abandonedH: string;
		lonely: (n: string, ex: string) => string;
		lookalike: (a: string, b: string) => string;
		slotH: string;
		slot: (day: string, range: string | null) => string;
		resolutionH: (next: number) => string;
		resText: {
			linksPerNote: (now: string, target: string, next: number) => string;
			orphanShare: (now: string, target: string, next: number) => string;
			activeDays: (now: string, target: string, next: number) => string;
			drop: (label: string, now: string, prev: string) => string;
		};
		resWhy: { linksPerNote: string; orphanShare: string; activeDays: (perMonth: number) => string; drop: string };
	};
	share: { title: string; brand: string; subtitle: string; topics: string; type: string; footer: string; heat: string; less: string; more: string; lengths: string; lengthLabels: [string, string, string, string] };
	moments: {
		title: string;
		firstH: string; first: (link: string) => string;
		bigH: string; big: (n: string, link: string | null) => string;
		rollH: string; roll: (n: string, link: string | null) => string;
		quietH: string; quiet: (n: string) => string;
	};
	metricNames: Record<ResMetric, string>;
	gl: {
		title: (y: number) => string;
		reached: string;
		notYet: string;
		resolution: string;
		resolutionDetail: (name: string, target: string, now: string, mode: "atLeast" | "below") => string;
		stubs: string;
		stubsDetail: (grown: number, n: number) => string;
		treasures: string;
		treasuresDetail: (reread: number, n: number) => string;
		overview: string;
		overviewDetail: (done: number, n: number, tags: string[]) => string;
		tags: string;
		tagsDetail: (before: number, now: number) => string;
	};
	card: { type: (y: number) => string; level: string; connection: string; depth: string; range: string; rhythm: string; no: (i: number, n: number) => string };
	typesTitle: string;
	types: string[];
	/** "Red horse" design: the five note-taker types as zodiac animals */
	zodiac: { animals: Partial<Record<PersonaId, { name: string; emoji: string }>>; typesTitle: string };
	/** Developer mode: code recap */
	code: {
		title: (y: number) => string;
		none: (y: number) => string;
		intro: (codeNotes: string, notes: string, blocks: string, lines: string, share: string) => string;
		langsH: string;
		moreLangs: (n: string) => string;
		main: (lang: string, share: string) => string;
		newLangs: (list: string) => string;
		longest: (lines: string, lang: string, link: string) => string;
		month: (m: string, n: string) => string;
		inline: (n: string, notes: string) => string;
		compare: (prevYear: number, prev: string, now: string, delta: string) => string;
		/** share of each role, e.g. "Frontend 45 % · DevOps 20 %" */
		stack: (list: string) => string;
		roles: Record<RoleId, string>;
		/** how the code is written down: name and one sentence */
		style: (name: string, text: string) => string;
		styles: Record<CodeStyleId, { name: string; text: string }>;
		/** too few blocks with a recognisable role */
		noRole: string;
		/** role of the year: card text and one next step (takeaway) */
		types_: Record<CodeTypeId, { name: string; emoji: string; text: string; tipH: string; tip: string }>;
		card: { type: (style: string) => string; langs: string; focus: string; length: string; explain: string };
		typesTitle: string;
		types: string[];
		stylesTitle: string;
		hintCounted: string;
		hintTurnOn: (n: string) => string;
		tk: {
			bareH: string;
			bare: (n: string) => string;
			overviewH: string;
			overview: (lang: string, n: string) => string;
			unlabeledH: string;
			unlabeled: (n: string, all: boolean) => string;
		};
	};
	/** Closing page "Gratitude & outlook" */
	th: {
		title: string;
		peopleH: string;
		people: (y: number) => string;
		inNotes: (n: string, one: boolean) => string;
		draftH: string;
		draftOne: (name: string, n: string, one: boolean, y: number) => string;
		draftMany: (names: string[], y: number) => string;
		quotesH: string;
		quote: (text: string) => string;
		noQuotes: string;
		qThankful: string;
		qWho: string;
		qOutlook: (next: number) => string;
		againH: string;
		againQ: (y: number) => string;
		relive: (next: number) => string;
		restart: (next: number) => string;
		answersH: string;
		answersHint: string;
		hintCounted: string;
	};
	// UI
	ui: Record<string, string>;
}

const de: Strings = {
	months: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
	weekdays: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
	title: (y) => `Dein ${y} in Obsidian`,
	heroLine: (n, w, d) => `**${n}** neue Notizen · **${w}** Wörter · **${d}** aktive Tage`,
	notesLabel: "Notizen",
	wordsLabel: "Wörter",
	linksLabel: "Links",
	tagsLabel: "Tags",
	sWriting: "Was du geschrieben hast",
	sNetwork: "Dein Wissensnetz",
	sTags: "Deine Themen",
	sRhythm: "Dein Rhythmus",
	sDaily: "Deine Tagesnotizen",
	sPersona: "Dein Notiz-Typ",
	sCompare: (p) => `Im Vergleich zu ${p}`,
	sCompareRange: (a, b) => `Im Vergleich zu ${a} bis ${b}`,
	cmpVs: (y) => `ggü. ${y}`,
	cmpBest: "Bestwert",
	cmpSince: (y) => `ab ${y}`,
	sHints: "Wie gezählt wurde",
	writing: [
		(n, w, a) => `Du hast **${n} Notizen** angelegt und dabei **${w} Wörter** geschrieben. Im Schnitt hat jede Notiz ${a} Wörter.`,
		(n, w, a) => `**${n} neue Notizen**, zusammen **${w} Wörter**. Das sind durchschnittlich ${a} Wörter pro Gedanke.`,
		(n, w, a) => `Dein Vault ist um **${n} Notizen** gewachsen. Darin stecken **${w} Wörter**, also rund ${a} pro Notiz.`,
	],
	longest: (l, w) => `Deine längste Notiz war ${l} mit **${w} Wörtern**.`,
	firstLast: (f, l) => `Angefangen hat dein Jahr mit ${f}, aufgehört mit ${l}.`,
	edited: (n) => `Außerdem hast du **${n} ältere Notizen** wieder hervorgeholt und überarbeitet.`,
	otherFiles: (n, one, parts) => `Neben Notizen ${one ? "kam" : "kamen"} **${n} ${one ? "weitere Datei" : "weitere Dateien"}** in deinen Vault${parts ? `: ${parts}` : ""}.`,
	otherFileKinds: {
		images: (n, one) => `${n} ${one ? "Bild" : "Bilder"}`,
		pdfs: (n, one) => `${n} ${one ? "PDF" : "PDFs"}`,
		canvas: (n) => `${n} Canvas`,
		other: (n) => `${n} sonstige`,
	},
	network: [
		(l, p) => `Du hast **${l} Links** gesetzt, im Schnitt ${p} pro Notiz.`,
		(l, p) => `**${l} Verbindungen** sind neu entstanden. Das sind ${p} Links pro Notiz.`,
	],
	mostLinked: (l, n) => `Dein Dreh- und Angelpunkt: ${l} wird von **${n} Notizen** verlinkt.`,
	hub: (l, n) => `Die Notiz mit den meisten ausgehenden Links ist ${l} (**${n}**).`,
	orphans: (n, ex) => `**${n} Notizen** stehen noch ganz allein da, ohne Links rein oder raus${ex}. Vielleicht ein Projekt für ${new Date().getFullYear() + 1}?`,
	noOrphans: "Keine einzige verwaiste Notiz. Alles ist verbunden.",
	tagsIntro: (n) => `Du hast **${n} verschiedene Tags** benutzt.`,
	topTags: "Deine Top 3 Themen:",
	tagNotes: (n) => `${n} Notizen`,
	newTags: (n, list) => `**${n} Tags** waren dieses Jahr ganz neu, zum Beispiel ${list}.`,
	noTags: "Tags waren dieses Jahr nicht so dein Ding. Auch okay.",
	topFolders: (list) => `Am meisten los war in diesen Ordnern: ${list}.`,
	month: (m, n) => `Dein stärkster Monat war der **${m}** mit **${n} Notizen**.`,
	weekday: (d) => `Am liebsten schreibst du am **${d}**.`,
	hour: (r, label) => `Deine Lieblingszeit: **${r} Uhr**. Du bist eindeutig ${label}.`,
	hourLabels: { night: "eine Nachteule", morning: "ein Early Bird", day: "ein Tagmensch", evening: "ein Feierabend-Mensch" },
	streak: (n, s, e) => `Längste Serie: **${n} Tage am Stück** mit neuen Notizen (${s} bis ${e}).`,
	busiest: (d, n) => `Dein produktivster Tag war der ${d} mit **${n} Notizen**.`,
	dailyLine: (n, s, st) => `Du hast **${n} Tagesnotizen** geschrieben. Das ist ${s} deiner Notizen. Deine längste Tagebuch-Serie: **${st} Tage**.`,
	personas: {
		journaler: { emoji: "📔", name: "Tagebuch-Seele", text: "Du bleibst dran. Tag für Tag kommst du zu deinen Notizen zurück." },
		nightowl: { emoji: "🦉", name: "Nachteule", text: "Deine besten Gedanken kommen, wenn alle anderen schlafen." },
		earlybird: { emoji: "🌅", name: "Early Bird", text: "Bevor der Tag richtig anfängt, hast du schon notiert, was zählt." },
		networker: { emoji: "🧶", name: "Netzwerk-Profi", text: "Du denkst in Verbindungen. Kaum eine Notiz bleibt bei dir allein." },
		deepdiver: { emoji: "🐋", name: "Deep Diver", text: "Du gehst in die Tiefe. Deine Notizen sind lang, ausführlich und gründlich." },
		gardener: { emoji: "🪴", name: "Gärtner:in", text: "Du pflegst lieber, als neu zu pflanzen. Alte Notizen werden bei dir immer besser." },
		curator: { emoji: "🖼️", name: "Kurator:in", text: "Ordnung ist dein Superpower. Deine Tags sind ein eigenes kleines System." },
		collector: { emoji: "🫙", name: "Ideen-Sammler:in", text: "Viele kurze Notizen, schnell festgehalten. Du lässt keine Idee entwischen." },
		allrounder: { emoji: "🎒", name: "Allrounder:in", text: "Ein bisschen von allem. Dein Vault ist so vielseitig wie du." },
	},
	compareLine: (label, now, prev, d) => `${label}: **${now}** (Vorjahr ${prev}, ${d})`,
	compareNone: (p) => `Für ${p} wurden in der Auswahl keine Notizen gefunden. Nächstes Jahr gibt es hier deinen Vergleich.`,
	more: "mehr",
	less: "weniger",
	hintSync: (d, s) => `Achtung: ${s} der Notizen haben als Erstelldatum den ${d}. Das passiert oft nach Sync, Umzug oder Import. Tipp: In den Einstellungen eine andere Datumsquelle wählen oder ein Datum ins Frontmatter schreiben.`,
	hintOrigins: (list) => `Datum der Notizen ermittelt aus: ${list}.`,
	hintDailyOn: (n, how) => `**Mit Tagesnotizen:** ${n} Tagesnotizen erkannt (${how}). Ihr Datum kommt aus dem Dateinamen, sie zählen zu Notizen und Wörtern, aber nicht als „verwaist“, und haben eine eigene Karte.`,
	hintDailyHow: { auto: "automatisch am Dateinamen", on: "Tagesnotizen in den Einstellungen eingeschaltet", folder: (f) => `Ordner „${f}“ oder Dateiname` },
	hintDailyOff: "**Ohne Tagesnotizen:** Es wurden keine Tagesnotizen erkannt. Wenn du welche nutzt, stell sie in den Einstellungen unter „Tagesnotizen“ ein oder gib ihren Ordner an.",
	hintDailyDisabled: "**Ohne Tagesnotizen:** In den Einstellungen ausgeschaltet. Notizen mit Datum im Namen werden wie normale Notizen gezählt.",
	hintAll: "Datum jeder Notiz: aus dem Frontmatter, sonst aus dem Dateinamen, sonst das Erstelldatum der Datei.",
	hintNonDaily: "Für alle anderen Notizen gilt: Datum aus dem Frontmatter, sonst aus dem Dateinamen, sonst das Erstelldatum der Datei.",
	originNames: { frontmatter: "Frontmatter", filename: "Dateiname", created: "Erstelldatum der Datei", modified: "Änderungsdatum" },
	empty: (y) => `Für ${y} wurden in der Auswahl keine Notizen gefunden. Prüfe Jahr, Ordnerauswahl und Datumsquelle in den Einstellungen.`,
	footer: (d, s) => `Erstellt mit Vault Wrapped am ${d} · Auswahl: ${s}`,
	wholeVault: "ganzer Vault",
	tk: {
		title: (n) => `Deine Erkenntnisse für ${n}`,
		stubsH: "Unfertige Gedanken",
		stubs: (n) => `**${n} kurze Notizen** warten darauf, zu wachsen. Fang mit denen an, auf die schon andere Notizen zeigen:`,
		stubItem: (l, w, b) => `${l} · ${w} Wörter${b > 0 ? `, ${b}× verlinkt` : ""}`,
		treasuresH: "Vergessene Schätze",
		treasures: "Lange Notizen, die du länger nicht angefasst hast. Lohnt sich, nochmal reinzulesen:",
		treasureItem: (l, w, m) => `${l} · ${w} Wörter, zuletzt vor ${m} Monaten bearbeitet`,
		overviewH: "Themen ohne Zuhause",
		overview: (t, n) => `**#${t}** hat ${n} Notizen, aber keine Übersicht. Leg eine Notiz an, die sie alle verlinkt.`,
		abandonedH: "Verlassene Tags",
		lonely: (n, ex) => `**${n} Tags** hast du nur ein einziges Mal benutzt, z. B. ${ex}. Behalten, zusammenlegen oder loslassen?`,
		lookalike: (a, b) => `#${a} und #${b} sehen aus wie derselbe Tag.`,
		slotH: "Dein Schreib-Slot",
		slot: (d, r) => `Am **${d}${r ? ` zwischen ${r} Uhr` : ""}** schreibst du am meisten. Block dir die Zeit im Kalender.`,
		resolutionH: (n) => `Ein Vorsatz für ${n}`,
		resText: {
			linksPerNote: (now, t, n) => `Dieses Jahr hast du ${now} Links pro Notiz gesetzt. Ziel für ${n}: **${t} pro Notiz**.`,
			orphanShare: (now, t, n) => `${now} deiner Notizen sind unverlinkt. Ziel für ${n}: **unter ${t}**.`,
			activeDays: (now, t, n) => `Du hast an ${now} Tagen geschrieben. Ziel für ${n}: **${t} Tage**.`,
			drop: (l, now, prev) => `${l}: von ${prev} auf ${now} gesunken. Ziel: **wieder ${prev}**.`,
		},
		resWhy: {
			linksPerNote: "Warum? Eine verlinkte Notiz taucht in Graph und Backlinks auf, du findest sie also wieder, ohne zu suchen. 1 Link pro Notiz heißt: Im Schnitt hängt jede Idee an mindestens einer anderen.",
			orphanShare: "Warum? Eine unverlinkte Notiz findest du nur, wenn du gezielt nach ihr suchst. Ein Viertel weniger davon ist ein realistischer Schritt für ein Jahr, und jede verbundene Notiz taucht wieder in deinen Backlinks auf.",
			activeDays: (m) => `Warum? Regelmäßig schreiben hält deine Gedanken verbunden, wichtiger als viel auf einmal. Das ist nur etwa ${m === 1 ? "ein Tag" : m + " Tage"} mehr pro Monat.`,
			drop: "Warum? Das Niveau vom Vorjahr ist das realistischste Ziel, du hast es ja schon einmal geschafft.",
		},
	},
	share: { title: "Deine Share-Karte", brand: "VAULT WRAPPED", subtitle: "Dein Jahr in Notizen", topics: "Top-Themen", type: "Notiz-Typ", footer: "Erstellt mit Vault Wrapped", heat: "Dein Jahr, Tag für Tag", less: "weniger", more: "mehr", lengths: "Deine Notizlängen", lengthLabels: ["< 100 Wörter", "100–299", "300–799", "800+"] },
	moments: {
		title: "Dein Jahr in Notizen",
		firstH: "Die erste Seite", first: (l) => `Alles begann mit ${l}.`,
		bigH: "Der große Tag", big: (n, l) => `**${n} neue Notizen** an einem einzigen Tag${l ? `, darunter ${l}` : ""}.`,
		rollH: "Im Flow", roll: (n, l) => `**${n} Tage am Stück** mit neuen Notizen.${l ? ` Angefangen hat es mit ${l}.` : ""}`,
		quietH: "Die stille Phase", quiet: (n) => `**${n} Tage** Pause. Auch Ideen brauchen Zeit.`,
	},
	metricNames: { linksPerNote: "Links pro Notiz", orphanShare: "Anteil unverlinkter Notizen", activeDays: "Aktive Tage", notes: "Notizen", words: "Wörter", links: "Links" },
	gl: {
		title: (y) => `Deine Ziele für ${y}: geschafft?`,
		reached: "Geschafft",
		notYet: "Noch nicht",
		resolution: "Vorsatz",
		resolutionDetail: (n, t, now, m) => `${n}: Ziel ${m === "below" ? "unter " : ""}${t}, erreicht ${now}`,
		stubs: "Unfertige Gedanken ausbauen",
		stubsDetail: (g, n) => `${g} von ${n} Notizen haben jetzt 50+ Wörter`,
		treasures: "Vergessene Schätze wiederlesen",
		treasuresDetail: (r, n) => `${r} von ${n} wieder geöffnet und bearbeitet`,
		overview: "Übersichten für Themen anlegen",
		overviewDetail: (d, n, tags) => `${d} von ${n} haben jetzt ein Zuhause (${tags.map((x) => "#" + x).join(", ")})`,
		tags: "Verlassene Tags aufräumen",
		tagsDetail: (b, now) => `vorher ${b}, jetzt ${now} Tags, die nur einmal vorkommen`,
	},
	card: { type: (y) => `Notiz-Typ · ${y}`, level: "LV", connection: "Vernetzung", depth: "Tiefe", range: "Vielfalt", rhythm: "Rhythmus", no: (i, n) => `Nr. ${String(i).padStart(2, "0")} / ${String(n).padStart(2, "0")}` },
	typesTitle: "So entsteht dein Notiz-Typ: Jeder Kartenwert wird auf seinen Balken umgerechnet (voll bei 3 Links pro Notiz, 800 Wörtern, 40 Tags, 200 aktiven Tagen). Der längste Balken gewinnt, wenn er klar heraussticht:",
	types: [
		"🧶 Netzwerk-Profi: Vernetzung (Links pro Notiz) sticht heraus",
		"🐋 Deep Diver: Tiefe (Wörter pro Notiz) sticht heraus",
		"🖼️ Kurator:in: Vielfalt (verschiedene Tags) sticht heraus",
		"📔 Tagebuch-Seele: Rhythmus (aktive Tage) sticht heraus, oder mindestens die Hälfte sind Tagesnotizen",
		"🎒 Allrounder:in: kein Balken sticht klar heraus",
	],
	zodiac: {
		animals: {
			networker: { name: "Tiger", emoji: "🐯" },
			deepdiver: { name: "Drache", emoji: "🐲" },
			curator: { name: "Schlange", emoji: "🐍" },
			journaler: { name: "Ochse", emoji: "🐂" },
			allrounder: { name: "Pferd", emoji: "🐴" },
		},
		typesTitle: "So entsteht dein Sternzeichen: Jedes Tier steht für einen Notiz-Typ, es hat nichts mit deinem Geburtsjahr zu tun. Jeder Kartenwert wird auf seinen Balken umgerechnet (voll bei 3 Links pro Notiz, 800 Wörtern, 40 Tags, 200 aktiven Tagen). Der längste Balken gewinnt, wenn er klar heraussticht:",
	},
	code: {
		title: (y) => `Dein Code-Jahr ${y}`,
		none: (y) => `${y} hast du keine Code-Blöcke geschrieben. Gezählt wird Code, der in drei Backticks oder Tilden steht.`,
		intro: (cn, n, b, l, sh) => `In **${cn} von ${n} Notizen** steckt Code (${sh}): **${b} Code-Blöcke** mit **${l} Zeilen**.`,
		langsH: "Deine Sprachen (Code-Blöcke)",
		moreLangs: (n) => `… und ${n} weitere.`,
		main: (l, sh) => `Deine Hauptsprache war **${l}**: ${sh} deiner Code-Blöcke mit Sprachangabe.`,
		newLangs: (list) => `Neu dabei in diesem Jahr: ${list}.`,
		longest: (l, lang, link) => `Dein längster Snippet: **${l} Zeilen**${lang ? ` ${lang}` : ""} in ${link}.`,
		month: (m, n) => `Dein Code-Monat war der **${m}** mit **${n} Code-Blöcken**.`,
		inline: (n, notes) => `Dazu **${n}× Inline-Code** in ${notes} Notizen, also Befehle, Dateinamen und Variablen mitten im Text.`,
		compare: (py, p, now, d) => `${py}: ${p} Code-Blöcke · jetzt: **${now}** (${d})`,
		stack: (list) => `Dein Stack nach Code-Blöcken: ${list}.`,
		roles: { frontend: "Frontend", backend: "Backend", mobile: "Mobile", devops: "DevOps", data: "Data Engineering", ml: "Data Science / ML", systems: "Systems / Embedded", security: "Security", qa: "Testing", architect: "Architektur" },
		style: (name, text) => `Dein Stil: **${name}**. ${text}`,
		styles: {
			docs: { name: "Docs as Code", text: "Rund um jeden Block steht der Kontext. Wer das liest, braucht kein Onboarding-Meeting." },
			monolith: { name: "Monolith", text: "Deine Blöcke sind ganze Module, keine Schnipsel. Vielleicht ist ein Teil davon reif fürs eigene Repo." },
			oneliner: { name: "One-Liner", text: "Kurz, kopierbar, fertig. Dein Vault ist deine persönliche Shell-History, nur mit Suche." },
			snippets: { name: "Snippet Library", text: "Handliche Bausteine, groß genug zum Verstehen und klein genug zum Wiederverwenden." },
		},
		noRole: "Für eine Code-Rolle reicht es noch nicht: Dafür braucht es mindestens 5 Blöcke, deren Sprache oder Inhalt auf ein Fachgebiet hinweist.",
		types_: {
			frontend: { emoji: "🎨", name: "Frontend Engineer", text: "Komponenten, State und das eine Pixel, das nur in Safari verrutscht. Du baust den Teil, den alle sehen.", tipH: "Performance-Budget festlegen", tip: "Leg eine Notiz mit deinen Grenzwerten an und prüf sie vor jedem Release. Als gut gelten bei den Core Web Vitals: LCP bis 2,5 s, INP bis 200 ms, CLS bis 0,1. Dazu eine kurze A11y-Liste: Tastaturbedienung, sichtbarer Fokus, Kontrast, Labels." },
			backend: { emoji: "🧱", name: "Backend Engineer", text: "Requests, Transaktionen, saubere Schnittstellen. Wenn niemand über deinen Service redet, läuft er.", tipH: "Fehlerfälle pro Endpoint notieren", tip: "Halte zu jedem wichtigen Endpoint drei Dinge fest: Timeout, Retry-Verhalten und ob er idempotent ist. Schreib dazu, welche Query am häufigsten läuft und welcher Index sie trägt. So findest du N+1-Probleme, bevor der On-Call sie findet." },
			fullstack: { emoji: "🥞", name: "Full-Stack Developer", text: "Vom Button bis zum Commit in der Datenbank. Du kennst beide Seiten der API, auch die unbequeme.", tipH: "API-Vertrag an einem Ort", tip: "Client und Server driften auseinander, wenn der Vertrag nur im Kopf steht. Beschreib Request, Response und Fehlercodes einmal, z. B. mit OpenAPI oder geteilten Typen, und verlinke die Notiz von beiden Seiten." },
			mobile: { emoji: "📱", name: "Mobile Developer", text: "Lifecycle, Offline-Modus und Store-Review. Du entwickelst für Geräte, die mitten im Request in den Tunnel fahren.", tipH: "Release-Checkliste schreiben", tip: "Ein Rollback im Store dauert, darum lohnt sich eine Liste: Versionsnummer, Signing, Migration der lokalen Daten, Test ohne Netz, gestaffelter Rollout. Einmal schreiben, bei jedem Release abhaken." },
			devops: { emoji: "♾️", name: "DevOps / SRE", text: "Pipelines, Container, Infrastructure as Code. Was du zweimal von Hand machst, läuft beim dritten Mal automatisch.", tipH: "Aus Befehlen ein Runbook machen", tip: "Such dir den Befehl, den du im Störfall brauchst, und ergänze: Symptom, Prüfung, Befehl, erwartete Ausgabe, Rollback. Nachts um drei liest niemand gern Shell-History." },
			data: { emoji: "🛢️", name: "Data Engineer", text: "Joins, Pipelines, Schemas. Du sorgst dafür, dass die Zahlen im Dashboard auch wirklich stimmen.", tipH: "Granularität dazuschreiben", tip: "Notier über jeder wichtigen Query, wofür genau eine Zeile steht, und ob der Load beim zweiten Lauf Duplikate erzeugt. Leg bei langsamen Queries den Plan aus EXPLAIN daneben, dann siehst du später, was der Index gebracht hat." },
			ml: { emoji: "🧪", name: "Data Scientist / ML", text: "Hypothese, Notebook, Plot. Und dann noch ein Lauf, nur mit einer anderen Learning Rate.", tipH: "Experimente reproduzierbar machen", tip: "Eine Zeile pro Lauf genügt: Datenstand, Seed, Parameter, Metrik und die Baseline, die es zu schlagen gilt. Prüf den Split dabei auf Data Leakage. Ein zu gutes Ergebnis ist meistens eins." },
			systems: { emoji: "🔌", name: "Systems / Embedded", text: "Speicher, Register, Interrupts. Du weißt, was unter der Abstraktion passiert, und hast das Datenblatt offen.", tipH: "Annahmen neben den Code", tip: "Schreib zu Low-Level-Snippets Zielplattform, Compiler-Flags und die Seite im Datenblatt. Notier auch, ob der Code mit AddressSanitizer und UBSan sauber läuft. Undefined Behavior fällt sonst erst beim nächsten Compiler-Update auf." },
			security: { emoji: "🔐", name: "Security Engineer", text: "Du liest Code mit der Frage, wie er kaputtgeht. Vertrauen ist gut, Least Privilege ist besser.", tipH: "Keine Secrets im Vault", tip: "Notizen liegen im Klartext und wandern über Sync auf jedes Gerät. Such einmal nach Tokens, Keys und Passwörtern und ersetz sie durch Platzhalter. Was schon synchronisiert war, gilt als bekannt: rotieren, nicht nur löschen. Und notier bei Scans immer den vereinbarten Scope." },
			qa: { emoji: "✅", name: "QA / Test Engineer", text: "Rot, grün, Refactoring. Du findest den Edge Case, den alle anderen für unmöglich hielten.", tipH: "Flaky Tests sammeln", tip: "Führ eine Liste der Tests, die mal rot und mal grün sind, mit vermuteter Ursache: Zeit, Reihenfolge, Netzwerk oder geteilter Zustand. Und schreib zu jedem Bug, auf welcher Ebene der Testpyramide er hätte auffallen sollen." },
			architect: { emoji: "📐", name: "Software Architect", text: "Kästchen, Pfeile, Trade-offs. Bei dir steht das Diagramm, bevor die erste Zeile Code entsteht.", tipH: "Entscheidungen als ADR festhalten", tip: "Ein Diagramm zeigt das Was, aber nicht das Warum. Schreib zu jeder größeren Entscheidung ein kurzes Architecture Decision Record: Kontext, Entscheidung, verworfene Alternativen, Folgen. Verlinke es direkt vom Diagramm." },
			generalist: { emoji: "🧭", name: "T-Shaped Generalist", text: "Heute CSS, morgen Kubernetes, dazwischen SQL. Du verstehst das ganze System, nicht nur dein Ticket.", tipH: "Den senkrechten T-Balken wählen", tip: "Breite hast du. Such dir für das nächste Jahr ein Gebiet aus, in dem du in die Tiefe gehst, und leg dafür eine Übersichtsnotiz an, die alle passenden Snippets verlinkt." },
		},
		card: { type: (style) => `Code-Typ · ${style}`, langs: "Sprachen", focus: "Stack-Fokus", length: "LOC / Block", explain: "Doku" },
		typesTitle: "So entsteht deine Code-Rolle: Jeder Code-Block bekommt ein Fachgebiet, zuerst nach typischem Inhalt (z. B. `import pandas`, `kubectl`, `expect(…)`), sonst nach seiner Sprache. Blöcke ohne klares Gebiet (JSON, Markdown, Regex, ohne Sprachangabe) bleiben außen vor. Ab 5 zugeordneten Blöcken gilt, von oben nach unten:",
		types: [
			"🔐 Security Engineer: mindestens 25 % YARA, Sigma, Snort oder Tools wie nmap, dazu CVE-Nummern",
			"✅ QA / Test Engineer: mindestens 25 % Tests (Gherkin, pytest, Jest, Cypress, JUnit)",
			"📐 Software Architect: mindestens 25 % Diagramme (Mermaid, PlantUML, Graphviz, D2)",
			"🥞 Full-Stack Developer: Frontend und Backend jeweils mindestens 25 %",
			"🎨 Frontend Engineer: mindestens 40 % JavaScript, TypeScript, HTML, CSS, Vue, Svelte",
			"🧱 Backend Engineer: mindestens 40 % Java, Go, C#, PHP, Ruby, Python, HTTP, GraphQL oder Web-Frameworks",
			"📱 Mobile Developer: mindestens 40 % Swift, Kotlin, Dart, Objective-C, React Native",
			"♾️ DevOps / SRE: mindestens 40 % Shell, YAML, Docker, Terraform, Nginx",
			"🛢️ Data Engineer: mindestens 40 % SQL, dbt, Spark, Airflow",
			"🧪 Data Scientist / ML: mindestens 40 % R, Julia, MATLAB oder Python mit pandas, scikit-learn, PyTorch",
			"🔌 Systems / Embedded: mindestens 40 % C, C++, Rust, Zig, Assembler, Arduino",
			"🧭 T-Shaped Generalist: kein Gebiet erreicht seine Grenze",
		],
		stylesTitle: "Dein Stil kommt aus Text und Länge: **Docs as Code** ab 120 Wörtern Text pro Block, sonst **Monolith** ab 30 Zeilen pro Block, **One-Liner** bis 4 Zeilen, dazwischen **Snippet Library**. Die Kartenbalken sind voll bei 8 Sprachen, 100 % Stack-Fokus, 40 Zeilen (LOC) und 150 Wörtern pro Block.",
		hintCounted: "Code zählt, wenn er in drei Backticks oder Tilden steht, auch in Callouts. Blöcke von Plugins wie Tasks, Suche oder Buttons zählen nicht. Kürzel werden zusammengefasst (js = JavaScript, py = Python, sh/bash = Shell).",
		hintTurnOn: (n) => `Du hast dieses Jahr **${n} Code-Blöcke** geschrieben. Schalte in den Einstellungen den **Entwicklermodus** ein, dann bekommst du dein Code-Jahr mit Sprachen, Stack und Code-Rolle dazu.`,
		tk: {
			bareH: "Snippets ohne README",
			bare: (n) => `**${n} Notizen** bestehen fast nur aus Code. Schreib in jede einen Satz: Welches Problem löst er, mit welcher Version lief er, was kann schiefgehen? Der Code zeigt das Wie, das Warum fehlt in einem Jahr. Fang hier an:`,
			overviewH: "Sprache ohne Entry Point",
			overview: (l, n) => `Deine **${n} Notizen mit ${l}** haben keine Übersicht. Leg eine Notiz „${l}“ an als Index und verlinke dort deine wichtigsten Snippets. DRY gilt auch fürs Suchen.`,
			unlabeledH: "Untyped: Code ohne Sprache",
			unlabeled: (n, all) => `${all ? `Keiner deiner **${n} Code-Blöcke** hat` : `**${n} Code-Blöcke** haben keine`}${all ? " eine" : ""} Sprachangabe. Schreib die Sprache direkt hinter die drei Backticks, z. B. \`python\`. Dann gibt es Syntax-Highlighting, und der Block zählt nächstes Jahr bei Sprachen und Stack mit.`,
		},
	},
	th: {
		title: "Dankbarkeit & Ausblick",
		peopleH: "Menschen deines Jahres",
		people: (y) => `Diese Menschen kamen ${y} am häufigsten in deinen Notizen vor:`,
		inNotes: (n, one) => `in ${n} ${one ? "Notiz" : "Notizen"}`,
		draftH: "Vorschlag für dein Danke",
		draftOne: (name, n, one, y) => `„Danke, ${name}! Ich habe auf mein Jahr ${y} zurückgeschaut, und du kommst in ${one ? "einer" : n} meiner Notizen vor. Schön, dass du dabei warst.“`,
		draftMany: (names, y) => `„Danke, ${names.slice(0, -1).join(", ")} und ${names[names.length - 1]}! Ich habe auf mein Jahr ${y} zurückgeschaut, und ihr kommt in meinen Notizen immer wieder vor. Schön, dass ihr dabei wart.“`,
		quotesH: "Wofür du Danke gesagt hast",
		quote: (x) => `„${x}“`,
		noQuotes: "In deinen Tagesnotizen kam dieses Jahr kein „danke“ oder „dankbar“ vor. Vielleicht eine kleine Gewohnheit für das neue Jahr: ein Satz am Abend reicht.",
		qThankful: "Wofür bist du dankbar?",
		qWho: "Wem möchtest du danken?",
		qOutlook: (n) => `Was erwartest du von ${n}?`,
		againH: "Nochmal erleben oder neu starten?",
		againQ: (y) => `Wie blickst du auf ${y}?`,
		relive: (n) => `🔁 Nochmal erleben. Das nehme ich mit nach ${n}:`,
		restart: (n) => `🌱 Neu starten. Das mache ich ${n} als Erstes anders:`,
		answersH: "Deine Antworten",
		answersHint: "Zum Ausfüllen: Wechsle in die Bearbeitungsansicht (Strg+E, am Mac Cmd+E) und schreib unter die Fragen. Alles ist freiwillig.",
		hintCounted: "Menschen deines Jahres: Personen-Notizen, gezählt nach Notizen dieses Jahres, die auf sie verlinken. Zitate stammen nur aus Tagesnotizen, in denen Wörter wie „danke“, „dankbar“ oder „grateful“ stehen. Alles bleibt in deinem Vault. Prüfe Namen und Zitate, bevor du den Rückblick teilst.",
	},
	ui: {
		cmdCreate: "Jahresrückblick erstellen",
		cmdPdf: "Jahresrückblick als PDF exportieren",
		ribbon: "Vault Wrapped",
		modalTitle: "Vault Wrapped",
		year: "Jahr",
		folders: "Ordner",
		foldersDesc: "Nichts angehakt = ganzer Vault.",
		compare: "Mit Vorjahr vergleichen",
		share: "Share-Karte als Bild erstellen",
		shareDesc: "Optional: ein Bild zum Teilen, z. B. für Instagram-Storys.",
		ratio: "Format",
		palette: "Farbpalette",
		palPastel: "Soft Pastel",
		palMidnight: "Midnight",
		palPeach: "Pfirsich",
		palSage: "Salbei",
		create: "Rückblick erstellen",
		done: "Dein Rückblick ist fertig",
		counting: "Zähle Notizen…",
		pdfHint: "Öffne den Rückblick und wähle „Als PDF exportieren“.",
		noRecap: "Kein Rückblick gefunden. Erstelle zuerst einen.",
		sLanguage: "Sprache",
		sDateSource: "Datumsquelle",
		sDateSourceDesc: "„Automatisch“ nimmt Frontmatter, dann den Dateinamen, dann das Erstelldatum. Tagesnotizen gehen immer nach dem Dateinamen.",
		dsAuto: "Automatisch",
		dsFrontmatter: "Frontmatter-Feld",
		dsFilename: "Datum im Dateinamen",
		dsCreated: "Erstelldatum der Datei",
		dsModified: "Änderungsdatum der Datei",
		sFmKeys: "Frontmatter-Felder",
		sFmKeysDesc: "Kommagetrennt, das erste gefüllte Feld gewinnt.",
		sDaily: "Tagesnotizen",
		sDailyDesc: "„Automatisch“ erkennt Notizen mit Datum als Name, z. B. 2025-03-14.",
		dmAuto: "Automatisch erkennen",
		dmOn: "Ich nutze Tagesnotizen",
		dmOff: "Ich nutze keine Tagesnotizen",
		sDailyFolder: "Ordner der Tagesnotizen (optional)",
		sInclude: "Standard-Ordner für den Rückblick",
		sIncludeDesc: "Ein Pfad pro Zeile. Leer = ganzer Vault. Kann beim Erstellen geändert werden.",
		sExclude: "Immer ausschließen",
		sExcludeDesc: "Ein Pfad pro Zeile, z. B. Vorlagen oder Archiv.",
		sOutput: "Zielordner für den Rückblick",
		sCompare: "Vorjahresvergleich",
		sCompareYears: "Jahre im Vergleich",
		sCompareYearsDesc: "Wie viele frühere Jahre der Vergleich zeigt. Jahre ohne Notizen werden übersprungen.",
		cyOne: "Nur Vorjahr",
		cyN: "Bis zu {n} Jahre",
		sOpen: "Nach dem Erstellen öffnen",
		style: "Design",
		styleDesc: "Look von Rückblick und Share-Karte.",
		stPastel: "Soft Pastel (Standard)",
		stHorse: "Rotes Pferd",
		stDeveloper: "Developer",
		stWriting: "Writing",
		palHorse: "Rotes Pferd",
		palDeveloper: "Developer",
		palWriting: "Writing",
		sTheme: "Farbmodus des Rückblicks",
		sThemeDesc: "Automatisch folgt Obsidian. Developer ist immer dunkel, Writing immer hell.",
		thAuto: "Automatisch",
		thLight: "Immer hell",
		thDark: "Immer dunkel",
		sSupport: "Vault Wrapped unterstützen",
		sSupportDesc: "Kostenlos. Über einen Kaffee freue ich mich.",
		sSupportBtn: "Ko-fi öffnen",
		devMode: "Entwicklermodus",
		devModeDesc: "Ergänzt ein Code-Jahr: Code-Blöcke, Sprachen, Stack und deine Code-Rolle.",
		codeToggle: "Code-Jahr (Entwicklermodus)",
		codeToggleDesc: "Code-Blöcke, Sprachen, Stack und deine Code-Rolle.",
		thanksToggle: "Dankbarkeit",
		thanksToggleDesc: "Abschlussseite mit wichtigen Menschen, Danke-Zitaten und Fragen zum Ausfüllen.",
		sPeople: "Personen-Notizen",
		sPeopleDesc: "Ordner oder Tags, mit Komma getrennt. Leer = automatisch erkennen.",
		sPeoplePlaceholder: "Netzwerk/Menschen, #freunde",
		sGraph: "Rückblick in der Graphansicht zeigen",
		sGraphDesc: "An: Der Rückblick ist mit allen erwähnten Notizen verbunden. Aus: Er bleibt ein einzelner Punkt.",
	},
};

const en: Strings = {
	months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
	weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
	title: (y) => `Your ${y} in Obsidian`,
	heroLine: (n, w, d) => `**${n}** new notes · **${w}** words · **${d}** active days`,
	notesLabel: "Notes",
	wordsLabel: "Words",
	linksLabel: "Links",
	tagsLabel: "Tags",
	sWriting: "What you wrote",
	sNetwork: "Your knowledge graph",
	sTags: "Your topics",
	sRhythm: "Your rhythm",
	sDaily: "Your daily notes",
	sPersona: "Your note-taker type",
	sCompare: (p) => `Compared to ${p}`,
	sCompareRange: (a, b) => `Compared to ${a}–${b}`,
	cmpVs: (y) => `vs ${y}`,
	cmpBest: "Best year",
	cmpSince: (y) => `from ${y}`,
	sHints: "How this was counted",
	writing: [
		(n, w, a) => `You created **${n} notes** and wrote **${w} words**. That's ${a} words per note on average.`,
		(n, w, a) => `**${n} new notes**, **${w} words** in total. About ${a} words per thought.`,
		(n, w, a) => `Your vault grew by **${n} notes** holding **${w} words**, roughly ${a} per note.`,
	],
	longest: (l, w) => `Your longest note was ${l} with **${w} words**.`,
	firstLast: (f, l) => `Your year started with ${f} and ended with ${l}.`,
	edited: (n) => `You also revisited and improved **${n} older notes**.`,
	otherFiles: (n, one, parts) => `Besides notes, **${n} other ${one ? "file" : "files"}** ${one ? "was" : "were"} added to your vault${parts ? `: ${parts}` : ""}.`,
	otherFileKinds: {
		images: (n, one) => `${n} ${one ? "image" : "images"}`,
		pdfs: (n, one) => `${n} ${one ? "PDF" : "PDFs"}`,
		canvas: (n, one) => `${n} ${one ? "canvas" : "canvases"}`,
		other: (n) => `${n} other`,
	},
	network: [
		(l, p) => `You added **${l} links**, ${p} per note on average.`,
		(l, p) => `**${l} new connections**, that's ${p} links per note.`,
	],
	mostLinked: (l, n) => `Your center of gravity: ${l} is linked from **${n} notes**.`,
	hub: (l, n) => `The note with the most outgoing links is ${l} (**${n}**).`,
	orphans: (n, ex) => `**${n} notes** are still on their own, with no links in or out${ex}. A project for ${new Date().getFullYear() + 1}?`,
	noOrphans: "Not a single orphan note. Everything is connected.",
	tagsIntro: (n) => `You used **${n} different tags**.`,
	topTags: "Your top 3 topics:",
	tagNotes: (n) => `${n} notes`,
	newTags: (n, list) => `**${n} tags** were brand new this year, e.g. ${list}.`,
	noTags: "Tags weren't really your thing this year. That's fine.",
	topFolders: (list) => `Busiest folders: ${list}.`,
	month: (m, n) => `Your strongest month was **${m}** with **${n} notes**.`,
	weekday: (d) => `Your favourite writing day is **${d}**.`,
	hour: (r, label) => `Your favourite time: **${r}**. You're clearly ${label}.`,
	hourLabels: { night: "a night owl", morning: "an early bird", day: "a daytime person", evening: "an evening person" },
	streak: (n, s, e) => `Longest streak: **${n} days in a row** with new notes (${s} to ${e}).`,
	busiest: (d, n) => `Your most productive day was ${d} with **${n} notes**.`,
	dailyLine: (n, s, st) => `You wrote **${n} daily notes**, ${s} of all your notes. Longest journaling streak: **${st} days**.`,
	personas: {
		journaler: { emoji: "📔", name: "The Journaler", text: "You keep showing up. Day after day, you come back to your notes." },
		nightowl: { emoji: "🦉", name: "The Night Owl", text: "Your best ideas show up when everyone else is asleep." },
		earlybird: { emoji: "🌅", name: "The Early Bird", text: "Before the day really starts, you've already written down what matters." },
		networker: { emoji: "🧶", name: "The Networker", text: "You think in connections. Hardly any note of yours stays alone." },
		deepdiver: { emoji: "🐋", name: "The Deep Diver", text: "You go deep. Your notes are long, detailed and thorough." },
		gardener: { emoji: "🪴", name: "The Gardener", text: "You'd rather tend than plant. Your old notes keep getting better." },
		curator: { emoji: "🖼️", name: "The Curator", text: "Order is your superpower. Your tags are a little system of their own." },
		collector: { emoji: "🫙", name: "The Collector", text: "Lots of short notes, captured fast. No idea escapes you." },
		allrounder: { emoji: "🎒", name: "The All-Rounder", text: "A bit of everything. Your vault is as versatile as you are." },
	},
	compareLine: (label, now, prev, d) => `${label}: **${now}** (last year ${prev}, ${d})`,
	compareNone: (p) => `No notes from ${p} found in this selection. Next year, your comparison will appear here.`,
	more: "more",
	less: "less",
	hintSync: (d, s) => `Heads-up: ${s} of the notes have ${d} as creation date. That often happens after syncing, moving or importing a vault. Tip: choose another date source in the settings or add a date to the frontmatter.`,
	hintOrigins: (list) => `Note dates taken from: ${list}.`,
	hintDailyOn: (n, how) => `**With daily notes:** ${n} daily notes detected (${how}). Their date comes from the file name. They count towards notes and words, are never counted as orphans, and get their own card.`,
	hintDailyHow: { auto: "automatically, by file name", on: "daily notes switched on in settings", folder: (f) => `folder “${f}” or file name` },
	hintDailyOff: "**Without daily notes:** No daily notes were detected. If you use them, switch them on under “Daily notes” in the settings or set their folder.",
	hintDailyDisabled: "**Without daily notes:** Switched off in the settings. Notes with a date in their name are counted like any other note.",
	hintAll: "Each note's date: from the frontmatter, otherwise from the file name, otherwise the file creation date.",
	hintNonDaily: "All other notes: date from the frontmatter, otherwise from the file name, otherwise the file creation date.",
	originNames: { frontmatter: "frontmatter", filename: "file name", created: "file creation date", modified: "file modification date" },
	empty: (y) => `No notes from ${y} found in this selection. Check year, folder selection and date source in the settings.`,
	footer: (d, s) => `Made with Vault Wrapped on ${d} · Selection: ${s}`,
	wholeVault: "whole vault",
	tk: {
		title: (n) => `Takeaways for ${n}`,
		stubsH: "Unfinished thoughts",
		stubs: (n) => `**${n} short notes** are waiting to grow. Start with the ones other notes already point to:`,
		stubItem: (l, w, b) => `${l} · ${w} words${b > 0 ? `, linked ${b}×` : ""}`,
		treasuresH: "Forgotten treasures",
		treasures: "Long notes you haven't touched in a while. Worth a reread:",
		treasureItem: (l, w, m) => `${l} · ${w} words, last edited ${m} months ago`,
		overviewH: "Topics without a home",
		overview: (t, n) => `**#${t}** has ${n} notes but no overview. Create a note that links them all.`,
		abandonedH: "Abandoned tags",
		lonely: (n, ex) => `**${n} tags** were used only once, e.g. ${ex}. Keep them, merge them or let them go?`,
		lookalike: (a, b) => `#${a} and #${b} look like the same tag.`,
		slotH: "Your writing slot",
		slot: (d, r) => `You write most on **${d}${r ? ` between ${r}` : ""}**. Block that time in your calendar.`,
		resolutionH: (n) => `A resolution for ${n}`,
		resText: {
			linksPerNote: (now, t, n) => `This year you made ${now} links per note. Goal for ${n}: **${t} per note**.`,
			orphanShare: (now, t, n) => `${now} of your notes are unlinked. Goal for ${n}: **below ${t}**.`,
			activeDays: (now, t, n) => `You wrote on ${now} days. Goal for ${n}: **${t} days**.`,
			drop: (l, now, prev) => `${l} dropped from ${prev} to ${now}. Goal: **back to ${prev}**.`,
		},
		resWhy: {
			linksPerNote: "Why? A linked note shows up in your graph and backlinks, so you find it again without searching. One link per note means that, on average, every idea is attached to at least one other.",
			orphanShare: "Why? An unlinked note can only be found by searching for it. A quarter fewer is a realistic step for one year, and every note you connect starts showing up in your backlinks again.",
			activeDays: (m) => `Why? Writing regularly keeps your ideas connected, more than writing a lot at once. It's only about ${m === 1 ? "one extra day" : m + " extra days"} a month.`,
			drop: "Why? Last year's level is the most realistic goal, because you've already reached it once.",
		},
	},
	share: { title: "Your share card", brand: "VAULT WRAPPED", subtitle: "Your year in notes", topics: "Top topics", type: "Note-taker type", footer: "Made with Vault Wrapped", heat: "Your year, day by day", less: "less", more: "more", lengths: "Your note lengths", lengthLabels: ["< 100 words", "100–299", "300–799", "800+"] },
	moments: {
		title: "Your year in notes",
		firstH: "The first page", first: (l) => `It all started with ${l}.`,
		bigH: "The big day", big: (n, l) => `**${n} new notes** in a single day${l ? `, including ${l}` : ""}.`,
		rollH: "On a roll", roll: (n, l) => `**${n} days in a row** with new notes.${l ? ` It started with ${l}.` : ""}`,
		quietH: "The quiet stretch", quiet: (n) => `**${n} days** of rest. Ideas need time too.`,
	},
	metricNames: { linksPerNote: "Links per note", orphanShare: "Share of unlinked notes", activeDays: "Active days", notes: "Notes", words: "Words", links: "Links" },
	gl: {
		title: (y) => `Your ${y} goals: did you make it?`,
		reached: "Reached",
		notYet: "Not yet",
		resolution: "Resolution",
		resolutionDetail: (n, t, now, m) => `${n}: goal ${m === "below" ? "below " : ""}${t}, you got ${now}`,
		stubs: "Grow unfinished thoughts",
		stubsDetail: (g, n) => `${g} of ${n} notes now have 50+ words`,
		treasures: "Reread forgotten treasures",
		treasuresDetail: (r, n) => `${r} of ${n} opened and edited again`,
		overview: "Give topics a home",
		overviewDetail: (d, n, tags) => `${d} of ${n} now have an overview (${tags.map((x) => "#" + x).join(", ")})`,
		tags: "Tidy up abandoned tags",
		tagsDetail: (b, now) => `from ${b} to ${now} tags used only once`,
	},
	card: { type: (y) => `Note-taker type · ${y}`, level: "LV", connection: "Connection", depth: "Depth", range: "Range", rhythm: "Rhythm", no: (i, n) => `No. ${String(i).padStart(2, "0")} / ${String(n).padStart(2, "0")}` },
	typesTitle: "How your note-taker type is picked: each card stat is turned into its bar (full at 3 links per note, 800 words, 40 tags, 200 active days). The longest bar wins if it clearly stands out:",
	types: [
		"🧶 The Networker: Connection (links per note) stands out",
		"🐋 The Deep Diver: Depth (words per note) stands out",
		"🖼️ The Curator: Range (different tags) stands out",
		"📔 The Journaler: Rhythm (active days) stands out, or at least half of your notes are daily notes",
		"🎒 The All-Rounder: no bar clearly stands out",
	],
	zodiac: {
		animals: {
			networker: { name: "Tiger", emoji: "🐯" },
			deepdiver: { name: "Dragon", emoji: "🐲" },
			curator: { name: "Snake", emoji: "🐍" },
			journaler: { name: "Ox", emoji: "🐂" },
			allrounder: { name: "Horse", emoji: "🐴" },
		},
		typesTitle: "How your zodiac sign is found: each animal stands for a note-taker type, it has nothing to do with the year you were born. Each card value is scaled to its bar (full at 3 links per note, 800 words, 40 tags, 200 active days). The longest bar wins if it clearly stands out:",
	},
	code: {
		title: (y) => `Your code year ${y}`,
		none: (y) => `You didn't write any code blocks in ${y}. Code counts when it sits between three backticks or tildes.`,
		intro: (cn, n, b, l, sh) => `**${cn} of ${n} notes** contain code (${sh}): **${b} code blocks** with **${l} lines**.`,
		langsH: "Your languages (code blocks)",
		moreLangs: (n) => `… and ${n} more.`,
		main: (l, sh) => `Your main language was **${l}**: ${sh} of your code blocks that name a language.`,
		newLangs: (list) => `New this year: ${list}.`,
		longest: (l, lang, link) => `Your longest snippet: **${l} lines**${lang ? ` of ${lang}` : ""} in ${link}.`,
		month: (m, n) => `Your code month was **${m}** with **${n} code blocks**.`,
		inline: (n, notes) => `Plus **${n}× inline code** in ${notes} notes: commands, file names and variables right in the text.`,
		compare: (py, p, now, d) => `${py}: ${p} code blocks · now: **${now}** (${d})`,
		stack: (list) => `Your stack by code blocks: ${list}.`,
		roles: { frontend: "Frontend", backend: "Backend", mobile: "Mobile", devops: "DevOps", data: "Data engineering", ml: "Data science / ML", systems: "Systems / embedded", security: "Security", qa: "Testing", architect: "Architecture" },
		style: (name, text) => `Your style: **${name}**. ${text}`,
		styles: {
			docs: { name: "Docs as Code", text: "Every block comes with its context. Nobody needs an onboarding meeting to read this." },
			monolith: { name: "Monolith", text: "Your blocks are whole modules, not snippets. Some of them may be ready for a repo of their own." },
			oneliner: { name: "One-Liner", text: "Short, copyable, done. Your vault is your personal shell history, just with search." },
			snippets: { name: "Snippet Library", text: "Handy building blocks, big enough to understand and small enough to reuse." },
		},
		noRole: "Not enough for a code role yet: it takes at least 5 blocks whose language or content points to a field.",
		types_: {
			frontend: { emoji: "🎨", name: "Frontend Engineer", text: "Components, state and that one pixel that only slips in Safari. You build the part everyone sees.", tipH: "Set a performance budget", tip: "Keep a note with your limits and check it before every release. Good Core Web Vitals are LCP up to 2.5 s, INP up to 200 ms and CLS up to 0.1. Add a short a11y list: keyboard use, visible focus, contrast, labels." },
			backend: { emoji: "🧱", name: "Backend Engineer", text: "Requests, transactions, clean interfaces. When nobody talks about your service, it's running.", tipH: "Write down failure modes per endpoint", tip: "Note three things for every important endpoint: its timeout, its retry behaviour and whether it is idempotent. Add the query that runs most often and the index behind it. That way you find N+1 problems before on-call does." },
			fullstack: { emoji: "🥞", name: "Full-Stack Developer", text: "From the button to the commit in the database. You know both sides of the API, even the awkward one.", tipH: "Keep the API contract in one place", tip: "Client and server drift apart when the contract only lives in your head. Describe request, response and error codes once, e.g. with OpenAPI or shared types, and link that note from both sides." },
			mobile: { emoji: "📱", name: "Mobile Developer", text: "Lifecycle, offline mode and store review. You build for devices that enter a tunnel mid-request.", tipH: "Write a release checklist", tip: "Rolling back in an app store takes time, so a list pays off: version number, signing, migration of local data, a test without network, staged rollout. Write it once, tick it off for every release." },
			devops: { emoji: "♾️", name: "DevOps / SRE", text: "Pipelines, containers, infrastructure as code. What you do by hand twice is automated the third time.", tipH: "Turn commands into a runbook", tip: "Pick the command you need during an incident and add: symptom, check, command, expected output, rollback. Nobody enjoys reading shell history at 3 a.m." },
			data: { emoji: "🛢️", name: "Data Engineer", text: "Joins, pipelines, schemas. You make sure the numbers on the dashboard are actually right.", tipH: "State the grain", tip: "Above every important query, write down what exactly one row stands for, and whether the load creates duplicates when it runs twice. For slow queries, keep the EXPLAIN plan next to it, so you can see later what the index did." },
			ml: { emoji: "🧪", name: "Data Scientist / ML", text: "Hypothesis, notebook, plot. And then one more run, just with a different learning rate.", tipH: "Make experiments reproducible", tip: "One line per run is enough: data version, seed, parameters, metric and the baseline to beat. Check the split for data leakage while you're at it. A result that looks too good usually is." },
			systems: { emoji: "🔌", name: "Systems / Embedded", text: "Memory, registers, interrupts. You know what happens below the abstraction, and the datasheet is open.", tipH: "Put assumptions next to the code", tip: "For low-level snippets, note the target platform, the compiler flags and the datasheet page. Also note whether the code runs clean with AddressSanitizer and UBSan. Otherwise undefined behaviour only shows up with the next compiler update." },
			security: { emoji: "🔐", name: "Security Engineer", text: "You read code asking how it breaks. Trust is good, least privilege is better.", tipH: "No secrets in your vault", tip: "Notes are plain text and sync to every device. Search once for tokens, keys and passwords and replace them with placeholders. Anything already synced counts as known: rotate it, don't just delete it. And always note the agreed scope next to a scan." },
			qa: { emoji: "✅", name: "QA / Test Engineer", text: "Red, green, refactor. You find the edge case everyone else called impossible.", tipH: "Collect flaky tests", tip: "Keep a list of tests that are sometimes red and sometimes green, with the likely cause: time, order, network or shared state. And for every bug, note which level of the test pyramid should have caught it." },
			architect: { emoji: "📐", name: "Software Architect", text: "Boxes, arrows, trade-offs. You have the diagram before the first line of code exists.", tipH: "Record decisions as ADRs", tip: "A diagram shows the what, not the why. Write a short architecture decision record for every bigger decision: context, decision, rejected alternatives, consequences. Link it right from the diagram." },
			generalist: { emoji: "🧭", name: "T-Shaped Generalist", text: "CSS today, Kubernetes tomorrow, SQL in between. You understand the whole system, not just your ticket.", tipH: "Pick the vertical bar of your T", tip: "You have the breadth. Choose one field to go deep in next year, and create an overview note for it that links every matching snippet." },
		},
		card: { type: (style) => `Code type · ${style}`, langs: "Languages", focus: "Stack focus", length: "LOC / block", explain: "Docs" },
		typesTitle: "How your code role is found: every code block gets a field, first by typical content (e.g. `import pandas`, `kubectl`, `expect(…)`), otherwise by its language. Blocks without a clear field (JSON, Markdown, regex, no language) are left out. From 5 matched blocks, top to bottom:",
		types: [
			"🔐 Security Engineer: at least 25% YARA, Sigma, Snort or tools like nmap, plus CVE numbers",
			"✅ QA / Test Engineer: at least 25% tests (Gherkin, pytest, Jest, Cypress, JUnit)",
			"📐 Software Architect: at least 25% diagrams (Mermaid, PlantUML, Graphviz, D2)",
			"🥞 Full-Stack Developer: frontend and backend at least 25% each",
			"🎨 Frontend Engineer: at least 40% JavaScript, TypeScript, HTML, CSS, Vue, Svelte",
			"🧱 Backend Engineer: at least 40% Java, Go, C#, PHP, Ruby, Python, HTTP, GraphQL or web frameworks",
			"📱 Mobile Developer: at least 40% Swift, Kotlin, Dart, Objective-C, React Native",
			"♾️ DevOps / SRE: at least 40% Shell, YAML, Docker, Terraform, Nginx",
			"🛢️ Data Engineer: at least 40% SQL, dbt, Spark, Airflow",
			"🧪 Data Scientist / ML: at least 40% R, Julia, MATLAB or Python with pandas, scikit-learn, PyTorch",
			"🔌 Systems / Embedded: at least 40% C, C++, Rust, Zig, assembly, Arduino",
			"🧭 T-Shaped Generalist: no field reaches its limit",
		],
		stylesTitle: "Your style comes from text and length: **Docs as Code** from 120 words of text per block, otherwise **Monolith** from 30 lines per block, **One-Liner** up to 4 lines, and **Snippet Library** in between. The card bars are full at 8 languages, 100% stack focus, 40 lines (LOC) and 150 words per block.",
		hintCounted: "Code counts when it sits between three backticks or tildes, also inside callouts. Plugin blocks such as Tasks, search queries or buttons don't count. Short names are merged (js = JavaScript, py = Python, sh/bash = Shell).",
		hintTurnOn: (n) => `You wrote **${n} code blocks** this year. Turn on **Developer mode** in the settings to add your code year with languages, stack and code role.`,
		tk: {
			bareH: "Snippets without a README",
			bare: (n) => `**${n} notes** are almost only code. Add one sentence to each: which problem does it solve, which version did it run on, what can go wrong? The code shows the how, but a year from now the why is gone. Start here:`,
			overviewH: "A language without an entry point",
			overview: (l, n) => `Your **${n} notes with ${l}** have no overview. Create a note called “${l}” as an index and link your most useful snippets there. DRY applies to searching, too.`,
			unlabeledH: "Untyped: code without a language",
			unlabeled: (n, all) => `${all ? `None of your **${n} code blocks** names` : `**${n} code blocks** don't name`} a language. Put it right after the three backticks, e.g. \`python\`. You get syntax highlighting, and the block counts towards your languages and stack next year.`,
		},
	},
	th: {
		title: "Gratitude & outlook",
		peopleH: "People of your year",
		people: (y) => `These people showed up most in your ${y} notes:`,
		inNotes: (n, one) => `in ${n} ${one ? "note" : "notes"}`,
		draftH: "A thank-you you could send",
		draftOne: (name, n, one, y) => `“Thank you, ${name}! I looked back at my ${y}, and you show up in ${one ? "one" : n} of my notes. I'm glad you were part of it.”`,
		draftMany: (names, y) => `“Thank you, ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}! I looked back at my ${y}, and you keep showing up in my notes. I'm glad you were part of it.”`,
		quotesH: "What you gave thanks for",
		quote: (x) => `“${x}”`,
		noQuotes: "No “thank you” or “grateful” in your daily notes this year. Maybe a small habit for the new one: a single sentence in the evening is enough.",
		qThankful: "What are you grateful for?",
		qWho: "Who would you like to thank?",
		qOutlook: (n) => `What do you expect from ${n}?`,
		againH: "Relive or restart?",
		againQ: (y) => `Would you live ${y} again, or rather start over?`,
		relive: (n) => `🔁 Relive. What I'm taking with me into ${n}:`,
		restart: (n) => `🌱 Restart. What I'll do differently first in ${n}:`,
		answersH: "Your answers",
		answersHint: "To fill this in, switch to editing view (Ctrl+E, on a Mac Cmd+E) and write below the questions. All of it is optional.",
		hintCounted: "People of your year: person notes, ranked by how many of this year's notes link to them. Quotes only come from daily notes that contain words like “thank you”, “grateful” or “danke”. Everything stays in your vault. Check names and quotes before you share your recap.",
	},
	ui: {
		cmdCreate: "Create year in review",
		cmdPdf: "Export year in review as PDF",
		ribbon: "Vault Wrapped",
		modalTitle: "Vault Wrapped",
		year: "Year",
		folders: "Folders",
		foldersDesc: "Nothing checked = whole vault.",
		compare: "Compare with previous year",
		share: "Create a share card image",
		shareDesc: "Optional: an image to share, e.g. for Instagram stories.",
		ratio: "Format",
		palette: "Colour palette",
		palPastel: "Soft Pastel",
		palMidnight: "Midnight",
		palPeach: "Peach",
		palSage: "Sage",
		create: "Create recap",
		done: "Your recap is ready",
		counting: "Counting notes…",
		pdfHint: "Open the recap and choose “Export to PDF”.",
		noRecap: "No recap found. Create one first.",
		sLanguage: "Language",
		sDateSource: "Date source",
		sDateSourceDesc: "“Automatic” uses frontmatter, then the file name, then the creation date. Daily notes always go by file name.",
		dsAuto: "Automatic",
		dsFrontmatter: "Frontmatter field",
		dsFilename: "Date in file name",
		dsCreated: "File creation date",
		dsModified: "File modification date",
		sFmKeys: "Frontmatter fields",
		sFmKeysDesc: "Comma separated; the first filled field wins.",
		sDaily: "Daily notes",
		sDailyDesc: "“Automatic” detects notes named by date, e.g. 2025-03-14.",
		dmAuto: "Detect automatically",
		dmOn: "I use daily notes",
		dmOff: "I don't use daily notes",
		sDailyFolder: "Daily notes folder (optional)",
		sInclude: "Default folders for the recap",
		sIncludeDesc: "One path per line. Empty = whole vault. Can be changed when creating.",
		sExclude: "Always exclude",
		sExcludeDesc: "One path per line, e.g. templates or archive.",
		sOutput: "Output folder",
		sCompare: "Compare with previous year",
		sCompareYears: "Years in the comparison",
		sCompareYearsDesc: "How many earlier years the comparison shows. Years without notes are skipped.",
		cyOne: "Last year only",
		cyN: "Up to {n} years",
		sOpen: "Open after creating",
		style: "Design",
		styleDesc: "Look of the recap and share card.",
		stPastel: "Soft Pastel (default)",
		stHorse: "Red horse",
		stDeveloper: "Developer",
		stWriting: "Writing",
		palHorse: "Red horse",
		palDeveloper: "Developer",
		palWriting: "Writing",
		sTheme: "Recap colour mode",
		sThemeDesc: "Automatic follows Obsidian. Developer is always dark, Writing always light.",
		thAuto: "Automatic",
		thLight: "Always light",
		thDark: "Always dark",
		sSupport: "Support Vault Wrapped",
		sSupportDesc: "Free to use. A coffee makes me happy.",
		sSupportBtn: "Open Ko-fi",
		devMode: "Developer mode",
		devModeDesc: "Adds a code year: code blocks, languages, stack and your code role.",
		codeToggle: "Code year (developer mode)",
		codeToggleDesc: "Code blocks, languages, stack and your code role.",
		thanksToggle: "Gratitude",
		thanksToggleDesc: "Closing page with key people, thank-you quotes and questions to fill in.",
		sPeople: "People notes",
		sPeopleDesc: "Folders or tags, separated by commas. Empty = detect automatically.",
		sPeoplePlaceholder: "Network/People, #friends",
		sGraph: "Show recap in graph view",
		sGraphDesc: "On: the recap connects to every note it mentions. Off: it stays a single dot.",
	},
};

export const STRINGS: Record<Lang, Strings> = { de, en };
