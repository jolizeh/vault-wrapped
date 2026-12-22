import { MarkdownView, App, getAllTags, DropdownComponent, Modal, Notice, Plugin, PluginSettingTab, Setting, SettingDefinitionItem, TFile, TFolder, ToggleComponent, normalizePath, requireApiVersion } from "obsidian";
import { looksLikeDailyName, RawFile, resolveDate } from "./dates";
import { STRINGS, Strings } from "./i18n";
import { renderRecap } from "./render";
import { computeYear, countOtherFiles } from "./stats";
import { buildGoals, checkGoals } from "./goals";
import { fmtMetricFactory } from "./render";
import { drawShareCard, ShareData, SIZES } from "./share";
import { drawThemedCard } from "./sharethemes";
import { isThemed, loadThemeArt } from "./themeart";
import { countWords } from "./words";
import { analyzeCode, computeCode } from "./code";
import { computeGratitude, findGratitude, isPersonNote, keepAnswers } from "./gratitude";
import { DEFAULT_SETTINGS, NoteRecord, RecapStyle, WrappedSettings, YearStats } from "./types";

/** Without developer mode, a recap with at least this many code blocks gets a hint to turn it on. */
const CODE_HINT_BLOCKS = 20;

const inFolder = (path: string, folder: string) => {
	const f = folder.replace(/^\/+|\/+$/g, "");
	return f === "" || path === f || path.startsWith(f + "/");
};

const styleNames = (t: Strings): Record<RecapStyle, string> => ({ pastel: t.ui.stPastel, horse: t.ui.stHorse, developer: t.ui.stDeveloper, writing: t.ui.stWriting });

const lines = (s: string) =>
	s
		.split("\n")
		.map((x) => x.trim())
		.filter(Boolean);

/** Obsidian's internal command registry (not part of the public typings). */
interface AppWithCommands {
	commands?: { executeCommandById?: (id: string) => boolean };
}

export default class WrappedPlugin extends Plugin {
	settings!: WrappedSettings;

	get t(): Strings {
		return STRINGS[this.settings.language] ?? STRINGS.de;
	}

	async onload() {
		await this.loadSettings();
		// Marks the table row of the strongest month, so the designs can colour it without the CSS :has() selector
		this.registerMarkdownPostProcessor((el) => el.querySelectorAll(".ow-max").forEach((max) => max.closest("tr")?.classList.add("ow-max-row")));
		this.addRibbonIcon("gift", this.t.ui.ribbon, () => new WrappedModal(this.app, this).open());
		this.addCommand({ id: "create-recap", name: this.t.ui.cmdCreate, callback: () => new WrappedModal(this.app, this).open() });
		this.addCommand({ id: "export-recap-pdf", name: this.t.ui.cmdPdf, callback: () => this.exportPdf() });
		this.addSettingTab(new WrappedSettingTab(this.app, this));
		this.applyTheme();
	}

	/** In November and December the current year, otherwise last year. */
	defaultYear(): number {
		const now = new Date();
		return now.getMonth() >= 10 ? now.getFullYear() : now.getFullYear() - 1;
	}

	onunload() {
		document.body.classList.remove("ow-force-light", "ow-force-dark");
	}

	/** Optional override of the recap colours; "auto" follows body.theme-dark (see styles.css). */
	applyTheme() {
		const m = this.settings.recapTheme;
		document.body.classList.toggle("ow-force-light", m === "light");
		document.body.classList.toggle("ow-force-dark", m === "dark");
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<WrappedSettings> | null);
	}
	async saveSettings() {
		await this.saveData(this.settings);
	}

	/** Files in scope: chosen folders minus excluded folders minus the output folder. */
	scopedFiles(folders: string[]): TFile[] {
		return this.inScope(this.app.vault.getMarkdownFiles(), folders);
	}

	/** Non-Markdown files (images, PDFs, canvas, …) in the same scope as the notes. */
	scopedOtherFiles(folders: string[]): TFile[] {
		return this.inScope(
			this.app.vault.getFiles().filter((f) => f.extension.toLowerCase() !== "md"),
			folders,
		);
	}

	inScope(files: TFile[], folders: string[]): TFile[] {
		const exclude = [...this.settings.excludeFolders, this.settings.outputFolder].filter(Boolean);
		return files.filter((f) => {
			if (folders.length && !folders.some((x) => inFolder(f.path, x))) return false;
			return !exclude.some((x) => inFolder(f.path, x));
		});
	}

	/** Paths of all person notes. Looks at the whole vault, because people notes often live outside the chosen folders. */
	personNotes(): Set<string> {
		const out = new Set<string>();
		for (const f of this.scopedFiles([])) {
			if (looksLikeDailyName(f.basename)) continue;
			const cache = this.app.metadataCache.getFileCache(f);
			const tags = (cache ? (getAllTags(cache) ?? []) : []).map((t) => t.replace(/^#/, "").toLowerCase());
			if (isPersonNote({ path: f.path, basename: f.basename, tags, frontmatter: cache?.frontmatter }, this.settings.peopleSource)) out.add(f.path);
		}
		return out;
	}

	async buildRecords(files: TFile[], gratitude = false): Promise<NoteRecord[]> {
		const s = this.settings;
		const keys = s.frontmatterKeys
			.split(",")
			.map((k) => k.trim())
			.filter(Boolean);
		const dailyCandidate = (f: TFile) => looksLikeDailyName(f.basename) || (!!s.dailyFolder && inFolder(f.path, s.dailyFolder));
		let dailyOn = s.dailyMode === "on";
		if (s.dailyMode === "auto") dailyOn = files.filter(dailyCandidate).length >= 10;

		const resolved = this.app.metadataCache.resolvedLinks;
		const records: NoteRecord[] = [];
		for (const f of files) {
			const cache = this.app.metadataCache.getFileCache(f);
			const raw: RawFile = {
				path: f.path,
				basename: f.basename,
				folder: f.parent?.path ?? "",
				ctime: f.stat.ctime,
				mtime: f.stat.mtime,
				frontmatter: cache?.frontmatter,
			};
			const isDaily = dailyOn && dailyCandidate(f);
			// getAllTags covers inline tags and frontmatter tags (lists, strings, with or without '#')
			const tags = new Set<string>((cache ? (getAllTags(cache) ?? []) : []).map((t) => t.replace(/^#/, "").toLowerCase()));
			const out = Object.keys(resolved[f.path] ?? {}).filter((p) => p.endsWith(".md"));
			const text = await this.app.vault.cachedRead(f);
			records.push({
				...raw,
				...resolveDate(raw, s.dateSource, keys, isDaily),
				mtime: new Date(f.stat.mtime),
				words: countWords(text),
				tags: [...tags],
				outLinks: out,
				isDaily,
				code: analyzeCode(text),
				thanks: gratitude && isDaily ? findGratitude(text) : undefined,
			});
		}
		return records;
	}

	async createRecap(
		year: number,
		folders: string[],
		compare: boolean,
		share: { on: boolean; ratio: WrappedSettings["shareRatio"]; palette: WrappedSettings["sharePalette"] } | null = null,
		/** Developer mode: add the code recap */
		code = false,
		/** Closing page "Gratitude & outlook" */
		gratitude = false,
		style: RecapStyle = this.settings.recapStyle,
	) {
		const t = this.t;
		const notice = new Notice(t.ui.counting, 0);
		try {
			const records = await this.buildRecords(this.scopedFiles(folders), gratitude);
			const stats = computeYear(records, year);
			const otherFiles = countOtherFiles(this.scopedOtherFiles(folders).map((f) => ({ extension: f.extension, ctime: f.stat.ctime })), year);
			const prev = compare ? computeYear(records, year - 1) : null;
			const history = compare ? earlierYears(records, year, this.settings.compareYears) : [];
			// Always counted (cheap): shown when developer mode is on, otherwise only a hint if there is a lot of code
			const codeStats = computeCode(records, year);
			const codePrev = code && compare ? computeCode(records, year - 1) : null;
			// Goals: check last year's, save this year's (per folder selection)
			const scope = folders.length ? [...folders].sort().join(",") : "*";
			const lastGoals = this.settings.goals?.[`${year - 1}|${scope}`];
			// Only review goals that were set during their own year (e.g. Dec 2026 for 2026) – a recap made
			// for a past year later on has no "next year" to check against. First real review: recap 2027.
			const goalsUsable = lastGoals && new Date(lastGoals.created + "T12:00:00").getFullYear() < year;
			const goalReview = goalsUsable && lastGoals ? { year: year - 1, checks: checkGoals(lastGoals, stats, records, t, fmtMetricFactory(this.settings.language)) } : null;
			const now = new Date();
			this.settings.goals = { ...(this.settings.goals ?? {}), [`${year}|${scope}`]: buildGoals(stats, prev, now) };
			await this.saveSettings();
			const folder = normalizePath(this.settings.outputFolder || "Wrapped");
			if (!this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder);
			const suffix = folders.length ? ` (${folders.map((f) => f.split("/").pop()).join(", ")})` : "";
			let shareImage: string | null = null;
			if (share?.on) shareImage = await this.writeShareCard(stats, folder, `Wrapped ${year}${suffix} story ${share.ratio.replace(":", "x")}.png`, share.ratio, share.palette);
			const md = renderRecap(stats, prev, {
				lang: this.settings.language,
				t,
				scopeLabel: folders.length ? folders.join(", ") : t.wholeVault,
				createdAt: new Date(),
				dailyMode: this.settings.dailyMode,
				dailyFolder: this.settings.dailyFolder,
				dailyCount: records.filter((r) => r.isDaily).length,
				goalReview,
				shareImage,
				showInGraph: this.settings.showInGraph,
				vaultName: this.app.vault.getName(),
				history,
				otherFiles,
				code: code ? { stats: codeStats, prev: codePrev } : null,
				gratitude: gratitude ? computeGratitude(records, year, this.personNotes()) : null,
				style,
				codeHint: !code && codeStats.blocks >= CODE_HINT_BLOCKS ? codeStats.blocks : 0,
			});
			const path = normalizePath(`${folder}/Wrapped ${year}${suffix}.md`);
			const existing = this.app.vault.getAbstractFileByPath(path);
			let file: TFile;
			if (existing instanceof TFile) {
				// Answers typed into the note survive when the recap is created again
				await this.app.vault.process(existing, (old) => keepAnswers(old, md, year));
				file = existing;
			} else file = await this.app.vault.create(path, md);
			notice.hide();
			new Notice(t.ui.done);
			if (this.settings.openAfterCreate) await this.app.workspace.getLeaf(false).openFile(file, { state: { mode: "preview" } });
			// The share card keeps its file name, so an open recap would go on showing the previous picture
			if (shareImage)
				for (const leaf of this.app.workspace.getLeavesOfType("markdown"))
					if (leaf.view instanceof MarkdownView && leaf.view.file?.path === file.path) leaf.view.previewMode.rerender(true);
		} catch (e) {
			notice.hide();
			console.error("[Vault Wrapped]", e);
			new Notice("Vault Wrapped: " + (e as Error).message);
		}
	}

	/** Draws the share card on a canvas and saves it as PNG next to the recap. Returns the file name. */
	async writeShareCard(
		s: ReturnType<typeof computeYear>,
		folder: string,
		name: string,
		ratio: WrappedSettings["shareRatio"],
		palette: WrappedSettings["sharePalette"],
	): Promise<string | null> {
		const t = this.t;
		const loc = this.settings.language === "de" ? "de-DE" : "en-US";
		const data: ShareData = {
			year: s.year,
			notes: s.notes.toLocaleString(loc),
			words: s.words.toLocaleString(loc),
			links: s.links.toLocaleString(loc),
			tags: s.tagsUsed.toLocaleString(loc),
			topTags: s.topTags.slice(0, 3).map((x) => x.key),
			dayCounts: s.suspiciousDates ? null : s.dayCounts,
			lengthBuckets: s.lengthBuckets,
			labels: {
				brand: t.share.brand,
				subtitle: t.share.subtitle,
				notes: t.notesLabel,
				words: t.wordsLabel,
				links: t.linksLabel,
				tags: t.tagsLabel,
				topics: t.share.topics,
				footer: t.share.footer,
				heat: t.share.heat,
				less: t.share.less,
				more: t.share.more,
				lengths: t.share.lengths,
				lengthLabels: t.share.lengthLabels,
			},
		};
		const [w, h] = SIZES[ratio];
		const canvas = createEl("canvas");
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext("2d");
		if (!ctx) return null;
		if (isThemed(palette)) drawThemedCard(ctx, data, ratio, palette, await loadThemeArt(palette));
		else drawShareCard(ctx, data, ratio, palette);
		const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/png"));
		if (!blob) return null;
		const buf = await blob.arrayBuffer();
		const path = normalizePath(`${folder}/${name}`);
		const existing = this.app.vault.getAbstractFileByPath(path);
		if (existing instanceof TFile) await this.app.vault.modifyBinary(existing, buf);
		else await this.app.vault.createBinary(path, buf);
		return name;
	}

	/**
	 * v0.1: open the recap in reading view and hand over to Obsidian's built-in "Export to PDF".
	 * styles.css contains print rules so the colours survive in the PDF.
	 */
	async exportPdf() {
		const t = this.t;
		let file = this.app.workspace.getActiveFile();
		if (!file || !this.isRecap(file)) {
			const recaps = this.app.vault
				.getMarkdownFiles()
				.filter((f) => this.isRecap(f))
				.sort((a, b) => b.stat.mtime - a.stat.mtime);
			file = recaps[0] ?? null;
		}
		if (!file) return new Notice(t.ui.noRecap);
		await this.app.workspace.getLeaf(false).openFile(file, { state: { mode: "preview" } });
		// "workspace:export-pdf" is Obsidian's own command; not part of the public API, so fall back to a hint.
		const commands = (this.app as unknown as AppWithCommands).commands;
		const ok = commands?.executeCommandById?.("workspace:export-pdf") ?? false;
		if (!ok) new Notice(t.ui.pdfHint);
	}

	isRecap(f: TFile): boolean {
		return this.app.metadataCache.getFileCache(f)?.frontmatter?.["wrapped-year"] != null;
	}

	allFolders(): string[] {
		const out: string[] = [];
		const walk = (folder: TFolder) => {
			for (const c of folder.children) {
				if (c instanceof TFolder) {
					if (!c.path.startsWith(".")) out.push(c.path);
					walk(c);
				}
			}
		};
		walk(this.app.vault.getRoot());
		return out.sort((a, b) => a.localeCompare(b));
	}
}

class WrappedModal extends Modal {
	year: number;
	folders: Set<string>;
	compare: boolean;
	share: boolean;
	ratio: WrappedSettings["shareRatio"];
	palette: WrappedSettings["sharePalette"];
	code: boolean;
	gratitude: boolean;
	style: RecapStyle;

	constructor(
		app: App,
		private plugin: WrappedPlugin,
	) {
		super(app);
		this.year = plugin.defaultYear();
		this.folders = new Set(plugin.settings.includeFolders);
		this.compare = plugin.settings.compareLastYear;
		this.share = plugin.settings.shareCard;
		this.ratio = plugin.settings.shareRatio;
		this.palette = plugin.settings.sharePalette;
		this.code = plugin.settings.devMode;
		this.gratitude = plugin.settings.gratitude;
		this.style = plugin.settings.recapStyle;
	}

	onOpen() {
		const t = this.plugin.t;
		const { contentEl } = this;
		contentEl.addClass("obsidian-wrapped-modal");
		this.setTitle(t.ui.modalTitle);

		new Setting(contentEl).setName(t.ui.year).addDropdown((d) => {
			const now = new Date().getFullYear();
			for (let y = now; y >= now - 10; y--) d.addOption(String(y), String(y));
			d.setValue(String(this.year)).onChange((v) => (this.year = +v));
		});
		new Setting(contentEl).setName(t.ui.compare).addToggle((tg) => tg.setValue(this.compare).onChange((v) => (this.compare = v)));
		let codeToggle: ToggleComponent | null = null;
		let paletteDrop: DropdownComponent | null = null;
		new Setting(contentEl)
			.setName(t.ui.style)
			.setDesc(t.ui.styleDesc)
			.addDropdown((d) =>
				d
					.addOptions(styleNames(t))
					.setValue(this.style)
					.onChange((v) => {
						this.style = v as RecapStyle;
						// Matching share card; the code year belongs to the Developer design. Both can still be changed below.
						this.palette = this.style;
						paletteDrop?.setValue(this.palette);
						if (this.style === "developer") {
							this.code = true;
							codeToggle?.setValue(true);
						}
					}),
			);
		new Setting(contentEl)
			.setName(t.ui.codeToggle)
			.setDesc(t.ui.codeToggleDesc)
			.addToggle((tg) => (codeToggle = tg).setValue(this.code).onChange((v) => (this.code = v)));
		new Setting(contentEl)
			.setName(t.ui.thanksToggle)
			.setDesc(t.ui.thanksToggleDesc)
			.addToggle((tg) => tg.setValue(this.gratitude).onChange((v) => (this.gratitude = v)));
		new Setting(contentEl)
			.setName(t.ui.sGraph)
			.setDesc(t.ui.sGraphDesc)
			.addToggle((tg) =>
				tg.setValue(this.plugin.settings.showInGraph).onChange(async (v) => {
					this.plugin.settings.showInGraph = v;
					await this.plugin.saveSettings();
				}),
			);

		// Optional share card (remembered for next time)
		const ratioSet = new Setting(contentEl).setName(t.ui.ratio).addDropdown((d) =>
			d
				.addOptions({ "9:16": "9:16 Story", "4:5": "4:5 Post", "1:1": "1:1" })
				.setValue(this.ratio)
				.onChange((v) => (this.ratio = v as WrappedSettings["shareRatio"])),
		);
		const palSet = new Setting(contentEl).setName(t.ui.palette).addDropdown((d) =>
			(paletteDrop = d)
				.addOptions({ pastel: t.ui.palPastel, midnight: t.ui.palMidnight, peach: t.ui.palPeach, sage: t.ui.palSage, horse: t.ui.palHorse, developer: t.ui.palDeveloper, writing: t.ui.palWriting })
				.setValue(this.palette)
				.onChange((v) => (this.palette = v as WrappedSettings["sharePalette"])),
		);
		const toggleExtras = () => {
			ratioSet.settingEl.toggle(this.share);
			palSet.settingEl.toggle(this.share);
		};
		const shareSet = new Setting(contentEl)
			.setName(t.ui.share)
			.setDesc(t.ui.shareDesc)
			.addToggle((tg) =>
				tg.setValue(this.share).onChange((v) => {
					this.share = v;
					toggleExtras();
				}),
			);
		contentEl.insertBefore(shareSet.settingEl, ratioSet.settingEl);
		toggleExtras();

		new Setting(contentEl).setName(t.ui.folders).setDesc(t.ui.foldersDesc).setHeading();
		const list = contentEl.createDiv({ cls: "obsidian-wrapped-folders" });
		for (const f of this.plugin.allFolders()) {
			const depth = f.split("/").length - 1;
			const row = list.createEl("label", { cls: "obsidian-wrapped-folder" });
			row.style.paddingLeft = `${depth * 1.2}em`;
			const cb = row.createEl("input", { type: "checkbox" });
			cb.checked = this.folders.has(f);
			cb.onchange = () => (cb.checked ? this.folders.add(f) : this.folders.delete(f));
			row.createSpan({ text: " " + f.split("/").pop() });
		}

		new Setting(contentEl).addButton((b) =>
			b
				.setButtonText(t.ui.create)
				.setCta()
				.onClick(async () => {
					this.close();
					Object.assign(this.plugin.settings, { shareCard: this.share, shareRatio: this.ratio, sharePalette: this.palette, devMode: this.code, gratitude: this.gratitude, recapStyle: this.style });
					await this.plugin.saveSettings();
					await this.plugin.createRecap(this.year, [...this.folders], this.compare, { on: this.share, ratio: this.ratio, palette: this.palette }, this.code, this.gratitude, this.style);
				}),
		);
	}

	onClose() {
		this.contentEl.empty();
	}
}

class WrappedSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private plugin: WrappedPlugin,
	) {
		super(app, plugin);
	}

	/** One list of settings, used by both the declarative API (1.13+) and the legacy fallback. */
	private rows(): Array<{ name: string; desc?: string; render: (row: Setting) => void }> {
		const p = this.plugin;
		const s = p.settings;
		const u = p.t.ui;
		const save = async () => p.saveSettings();
		return [
			{
				name: u.sLanguage,
				render: (row: Setting) => {
					row.addDropdown((d) =>
						d
							.addOptions({ de: "Deutsch", en: "English" })
							.setValue(s.language)
							.onChange(async (v) => {
								s.language = v as WrappedSettings["language"];
								await save();
								this.refresh();
							}),
					);
				},
			},
			{
				name: u.sDateSource,
				desc: u.sDateSourceDesc,
				render: (row: Setting) => {
					row.addDropdown((d) =>
						d
							.addOptions({ auto: u.dsAuto, frontmatter: u.dsFrontmatter, filename: u.dsFilename, created: u.dsCreated, modified: u.dsModified })
							.setValue(s.dateSource)
							.onChange(async (v) => {
								s.dateSource = v as WrappedSettings["dateSource"];
								await save();
							}),
					);
				},
			},
			{
				name: u.sFmKeys,
				desc: u.sFmKeysDesc,
				render: (row: Setting) => {
					row.addText((x) => x.setValue(s.frontmatterKeys).onChange(async (v) => ((s.frontmatterKeys = v), await save())));
				},
			},
			{
				name: u.sDaily,
				desc: u.sDailyDesc,
				render: (row: Setting) => {
					row.addDropdown((d) =>
						d
							.addOptions({ auto: u.dmAuto, on: u.dmOn, off: u.dmOff })
							.setValue(s.dailyMode)
							.onChange(async (v) => {
								s.dailyMode = v as WrappedSettings["dailyMode"];
								await save();
							}),
					);
				},
			},
			{
				name: u.sDailyFolder,
				render: (row: Setting) => {
					row.addText((x) =>
						x
							.setPlaceholder("Journal")
							.setValue(s.dailyFolder)
							.onChange(async (v) => ((s.dailyFolder = v.trim()), await save())),
					);
				},
			},
			{
				name: u.sInclude,
				desc: u.sIncludeDesc,
				render: (row: Setting) => {
					row.addTextArea((x) => x.setValue(s.includeFolders.join("\n")).onChange(async (v) => ((s.includeFolders = lines(v)), await save())));
				},
			},
			{
				name: u.sExclude,
				desc: u.sExcludeDesc,
				render: (row: Setting) => {
					row.addTextArea((x) => x.setValue(s.excludeFolders.join("\n")).onChange(async (v) => ((s.excludeFolders = lines(v)), await save())));
				},
			},
			{
				name: u.sOutput,
				render: (row: Setting) => {
					row.addText((x) => x.setValue(s.outputFolder).onChange(async (v) => ((s.outputFolder = v.trim() || "Wrapped"), await save())));
				},
			},
			{
				name: u.sCompare,
				render: (row: Setting) => {
					row.addToggle((x) => x.setValue(s.compareLastYear).onChange(async (v) => ((s.compareLastYear = v), await save())));
				},
			},
			{
				name: u.sCompareYears,
				desc: u.sCompareYearsDesc,
				render: (row: Setting) => {
					const opts: Record<string, string> = { "1": u.cyOne };
					for (const n of [2, 3, 5, 10]) opts[String(n)] = u.cyN.replace("{n}", String(n));
					row.addDropdown((d) =>
						d
							.addOptions(opts)
							.setValue(String(s.compareYears ?? 5))
							.onChange(async (v) => ((s.compareYears = Number(v)), await save())),
					);
				},
			},
			{
				name: u.sGraph,
				desc: u.sGraphDesc,
				render: (row: Setting) => {
					row.addToggle((x) => x.setValue(s.showInGraph).onChange(async (v) => ((s.showInGraph = v), await save())));
				},
			},
			{
				name: u.thanksToggle,
				desc: u.thanksToggleDesc,
				render: (row: Setting) => {
					row.addToggle((x) => x.setValue(s.gratitude).onChange(async (v) => ((s.gratitude = v), await save())));
				},
			},
			{
				name: u.sPeople,
				desc: u.sPeopleDesc,
				render: (row: Setting) => {
					row.addText((x) =>
						x
							.setPlaceholder(u.sPeoplePlaceholder)
							.setValue(s.peopleSource)
							.onChange(async (v) => ((s.peopleSource = v.trim()), await save())),
					);
				},
			},
			{
				name: u.style,
				desc: u.styleDesc,
				render: (row: Setting) => {
					row.addDropdown((d) =>
						d
							.addOptions(styleNames(p.t))
							.setValue(s.recapStyle)
							.onChange(async (v) => {
								s.recapStyle = v as RecapStyle;
								s.sharePalette = s.recapStyle;
								if (s.recapStyle === "developer") s.devMode = true;
								await save();
								this.refresh();
							}),
					);
				},
			},
			{
				name: u.sTheme,
				desc: u.sThemeDesc,
				render: (row: Setting) => {
					row.addDropdown((d) =>
						d
							.addOptions({ auto: u.thAuto, light: u.thLight, dark: u.thDark })
							.setValue(s.recapTheme)
							.onChange(async (v) => {
								s.recapTheme = v as WrappedSettings["recapTheme"];
								p.applyTheme();
								await save();
							}),
					);
				},
			},
			{
				name: u.sOpen,
				render: (row: Setting) => {
					row.addToggle((x) => x.setValue(s.openAfterCreate).onChange(async (v) => ((s.openAfterCreate = v), await save())));
				},
			},
			{
				name: u.sSupport,
				desc: u.sSupportDesc,
				render: (row: Setting) => {
					row.addButton((b) => b.setButtonText(u.sSupportBtn).onClick(() => window.open("https://ko-fi.com/jolizeh")));
				},
			},
			{
				name: u.devMode,
				desc: u.devModeDesc,
				render: (row: Setting) => {
					row.addToggle((x) =>
						x.setValue(s.devMode).onChange(async (v) => {
							s.devMode = v;
							await save();
						}),
					);
				},
			},
		];
	}

	/** Obsidian 1.13+: declarative settings, so they show up in settings search. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return this.rows().map((r) => ({ name: r.name, desc: r.desc, render: (row: Setting) => r.render(row) }));
	}

	/** Re-render after the language changes. */
	private refresh() {
		if (requireApiVersion("1.13.0")) this.update();
		else this.renderLegacy();
	}

	private renderLegacy() {
		const { containerEl } = this;
		containerEl.empty();
		for (const r of this.rows()) {
			const row = new Setting(containerEl).setName(r.name);
			if (r.desc) row.setDesc(r.desc);
			r.render(row);
		}
	}

	/** Fallback for Obsidian versions older than 1.13, which do not call getSettingDefinitions(). */
	display() {
		this.renderLegacy();
	}
}

/**
 * Earlier years for the multi-year comparison (0.1.5): up to `count` years before `year`,
 * oldest first, only years that have notes. Gaps (years without notes) are skipped.
 */
function earlierYears(records: NoteRecord[], year: number, count: number): YearStats[] {
	const n = Math.max(1, Math.min(10, Math.round(count || 1)));
	const out: YearStats[] = [];
	for (let y = year - n; y < year; y++) {
		if (!records.some((r) => r.date.getFullYear() === y)) continue;
		out.push(computeYear(records, y));
	}
	return out;
}
