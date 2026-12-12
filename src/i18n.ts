import { Lang, PersonaId } from "./types";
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
	sHints: string;
	// sentence variants: each array is picked deterministically
	writing: ((n: string, w: string, avg: string) => string)[];
	longest: (link: string, w: string) => string;
	firstLast: (first: string, last: string) => string;
	edited: (n: string) => string;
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
	support: string;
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
	sHints: "Wie gezählt wurde",
	writing: [
		(n, w, a) => `Du hast **${n} Notizen** angelegt und dabei **${w} Wörter** geschrieben. Im Schnitt hat jede Notiz ${a} Wörter.`,
		(n, w, a) => `**${n} neue Notizen**, zusammen **${w} Wörter**. Das sind durchschnittlich ${a} Wörter pro Gedanke.`,
		(n, w, a) => `Dein Vault ist um **${n} Notizen** gewachsen. Darin stecken **${w} Wörter**, also rund ${a} pro Notiz.`,
	],
	longest: (l, w) => `Deine längste Notiz war ${l} mit **${w} Wörtern**.`,
	firstLast: (f, l) => `Angefangen hat dein Jahr mit ${f}, aufgehört mit ${l}.`,
	edited: (n) => `Außerdem hast du **${n} ältere Notizen** wieder hervorgeholt und überarbeitet.`,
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
	support: "Gefällt dir Vault Wrapped? [Spendier mir einen Kaffee ☕](https://ko-fi.com/joliz)",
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
		sDateSourceDesc: "Woher kommt das Datum einer Notiz? „Automatisch“: Tagesnotizen nach Dateiname, sonst Frontmatter, dann Datum im Dateinamen, dann Erstelldatum der Datei.",
		dsAuto: "Automatisch",
		dsFrontmatter: "Frontmatter-Feld",
		dsFilename: "Datum im Dateinamen",
		dsCreated: "Erstelldatum der Datei",
		dsModified: "Änderungsdatum der Datei",
		sFmKeys: "Frontmatter-Felder",
		sFmKeysDesc: "Kommagetrennt, das erste gefüllte Feld gewinnt.",
		sDaily: "Tagesnotizen",
		sDailyDesc: "„Automatisch“ erkennt Notizen, deren Name ein Datum ist (z. B. 2025-03-14). Ab 10 Treffern gibt es einen eigenen Tagebuch-Abschnitt.",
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
		sOpen: "Nach dem Erstellen öffnen",
		sTheme: "Farbmodus des Rückblicks",
		sThemeDesc: "Automatisch folgt dem Obsidian-Theme (hell oder dunkel). Der PDF-Export bleibt immer hell.",
		thAuto: "Automatisch",
		thLight: "Immer hell",
		thDark: "Immer dunkel",
		sSupport: "Vault Wrapped unterstützen",
		sSupportDesc: "Das Plugin ist kostenlos. Wenn es dir Freude macht, freue ich mich über einen Kaffee.",
		sSupportBtn: "Ko-fi öffnen",
		sGraph: "Rückblick in der Graphansicht zeigen",
		sGraphDesc: "Der Rückblick erwähnt viele deiner Notizen. Ist der Schalter an, verbindet ihn die Graphansicht mit all diesen Notizen, und er sitzt als großer Knoten mitten in deinem Graphen. Ist er aus, kannst du die Notiznamen im Rückblick weiterhin anklicken, im Graphen entstehen aber keine Verbindungen. Der Rückblick ist dann nur noch ein einzelner Punkt ohne Linien. Wenn du auch diesen Punkt nicht sehen willst, öffne die Graphansicht und schreib -path:Wrapped ins Suchfeld der Filter.",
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
	sHints: "How this was counted",
	writing: [
		(n, w, a) => `You created **${n} notes** and wrote **${w} words**. That's ${a} words per note on average.`,
		(n, w, a) => `**${n} new notes**, **${w} words** in total. About ${a} words per thought.`,
		(n, w, a) => `Your vault grew by **${n} notes** holding **${w} words**, roughly ${a} per note.`,
	],
	longest: (l, w) => `Your longest note was ${l} with **${w} words**.`,
	firstLast: (f, l) => `Your year started with ${f} and ended with ${l}.`,
	edited: (n) => `You also revisited and improved **${n} older notes**.`,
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
	support: "Enjoying Vault Wrapped? [Buy me a coffee ☕](https://ko-fi.com/joliz)",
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
		sDateSourceDesc: "Where does a note's date come from? “Automatic”: daily notes by file name, otherwise frontmatter, then a date in the file name, then the file creation date.",
		dsAuto: "Automatic",
		dsFrontmatter: "Frontmatter field",
		dsFilename: "Date in file name",
		dsCreated: "File creation date",
		dsModified: "File modification date",
		sFmKeys: "Frontmatter fields",
		sFmKeysDesc: "Comma separated; the first filled field wins.",
		sDaily: "Daily notes",
		sDailyDesc: "“Automatic” detects notes whose name is a date (e.g. 2025-03-14). From 10 matches on, you get a journaling section.",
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
		sOpen: "Open after creating",
		sTheme: "Recap colour mode",
		sThemeDesc: "Automatic follows your Obsidian theme (light or dark). PDF export always stays light.",
		thAuto: "Automatic",
		thLight: "Always light",
		thDark: "Always dark",
		sSupport: "Support Vault Wrapped",
		sSupportDesc: "The plugin is free. If it makes you happy, a coffee makes me happy.",
		sSupportBtn: "Open Ko-fi",
		sGraph: "Show recap in graph view",
		sGraphDesc: "Your recap mentions many of your notes. When this is on, the graph view connects the recap to all of them, so it becomes a big hub in the middle of your graph. When it is off, you can still click every note name in the recap, but the graph draws no connections. The recap is then just one lonely dot. To hide that dot as well, open the graph view and type -path:Wrapped into the filter search box.",
	},
};

export const STRINGS: Record<Lang, Strings> = { de, en };
