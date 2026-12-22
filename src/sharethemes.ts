/** Share cards of the designs "Red horse", "Developer" and "Writing". Same data as share.ts, own pictures and layout. */
import { fitText, rrect, ShareData, ShareRatio, SIZES } from "./share";
import { ThemeArt, ThemedPalette } from "./themeart";

type Ctx = CanvasRenderingContext2D;
interface HeatLook {
	/** no note, then four steps from few to many */
	steps: [string, string, string, string, string];
	ink: string;
	font: string;
	radius: number;
	/** round dots that grow with the number of notes */
	dots?: boolean;
}

/** Sets the font and makes it smaller until the text fits. */
function fitFont(ctx: Ctx, text: string, maxW: number, size: number, font: (px: number) => string): number {
	let px = size;
	ctx.font = font(px);
	while (px > 12 && ctx.measureText(text).width > maxW) ctx.font = font(--px);
	return px;
}

const HEAT_GAP = 3.3;
const cellOf = (w: number) => (w - 52 * HEAT_GAP) / 53;
const heatHeight = (w: number) => cellOf(w) * 7 + HEAT_GAP * 6;

/** Year heatmap (or note-length bars when the dates are unreliable) with heading and legend. Returns nothing, fills w × (52 + heatHeight). */
function heat(ctx: Ctx, d: ShareData, x: number, y: number, w: number, look: HeatLook, title: (text: string, x: number, y: number) => void) {
	const cell = cellOf(w);
	const gy = y + 52;
	if (d.dayCounts) {
		title(d.labels.heat, x, y + 26);
		const counts = d.dayCounts;
		const sorted = Object.values(counts).filter((v) => v > 0).sort((a, b) => a - b);
		// one extreme day must not turn the rest of the year pale: scale to the 95th percentile
		const step = Math.max(1, (sorted[Math.floor(sorted.length * 0.95)] ?? 1) / 4);
		const jan1 = new Date(d.year, 0, 1, 12);
		const offset = (jan1.getDay() + 6) % 7;
		for (let i = 0; ; i++) {
			const dt = new Date(d.year, 0, 1 + i, 12);
			if (dt.getFullYear() !== d.year) break;
			const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
			const v = counts[key] ?? 0;
			const level = v === 0 ? 0 : Math.min(4, Math.ceil(v / step));
			const cx = x + Math.floor((i + offset) / 7) * (cell + HEAT_GAP);
			const cy = gy + ((i + offset) % 7) * (cell + HEAT_GAP);
			ctx.fillStyle = look.steps[level];
			if (look.dots) {
				ctx.beginPath();
				ctx.arc(cx + cell / 2, cy + cell / 2, level ? (cell / 2) * (0.5 + level * 0.14) : 1.4, 0, Math.PI * 2);
			} else rrect(ctx, cx, cy, cell, cell, look.radius);
			ctx.fill();
		}
		ctx.font = look.font;
		ctx.fillStyle = look.ink;
		ctx.textAlign = "right";
		let lx = x + w;
		ctx.fillText(d.labels.more, lx, y + 26);
		lx -= ctx.measureText(d.labels.more).width + 8;
		for (let k = 4; k >= 1; k--) {
			ctx.fillStyle = look.steps[k];
			rrect(ctx, lx - 20, y + 9, 20, 20, look.radius);
			ctx.fill();
			lx -= 28;
		}
		ctx.fillStyle = look.ink;
		ctx.fillText(d.labels.less, lx, y + 26);
		ctx.textAlign = "left";
		return;
	}
	title(d.labels.lengths, x, y + 26);
	const max = Math.max(1, ...d.lengthBuckets);
	const rowH = heatHeight(w) / 4;
	d.lengthBuckets.forEach((v, i) => {
		const ry = gy + i * rowH;
		ctx.font = look.font;
		ctx.fillStyle = look.ink;
		ctx.fillText(d.labels.lengthLabels[i], x, ry + rowH / 2 + 8);
		const bw = Math.max(8, ((w - 190 - 80) * v) / max);
		ctx.fillStyle = look.steps[i + 1];
		rrect(ctx, x + 190, ry + rowH * 0.18, bw, rowH * 0.64, look.radius);
		ctx.fill();
		ctx.fillStyle = look.ink;
		ctx.fillText(String(v), x + 190 + bw + 12, ry + rowH / 2 + 8);
	});
}

export function drawThemedCard(ctx: Ctx, d: ShareData, ratio: ShareRatio, theme: ThemedPalette, art: ThemeArt) {
	ctx.textBaseline = "alphabetic";
	ctx.textAlign = "left";
	ctx.imageSmoothingEnabled = false;
	if (theme === "horse") horse(ctx, d, ratio, art);
	else if (theme === "developer") developer(ctx, d, ratio, art);
	else writing(ctx, d, ratio, art);
}

function horse(ctx: Ctx, d: ShareData, ratio: ShareRatio, art: ThemeArt) {
	const [W, H] = SIZES[ratio];
	const tall = ratio === "9:16";
	const pad = 72;
	const inner = W - pad * 2;
	const title = (px: number) => `400 ${px}px "OW Title"`;
	const text = (px: number, w = 700) => `${w} ${px}px "OW Text"`;
	const panelH = 52 + heatHeight(inner - 52) + 52;
	const cols = ratio === "1:1" ? 4 : 2;
	const gap = tall ? 24 : 16;
	const tw = (inner - gap * (cols - 1)) / cols;
	const th = ratio === "1:1" ? 112 : tall ? 212 : 176;
	const tilesH = (4 / cols) * th + (4 / cols - 1) * gap;
	const showTopics = tall && d.topTags.length > 0;

	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, W, H);

	// brand
	let y = tall ? 72 : 40;
	ctx.fillStyle = "#c4262a";
	ctx.font = title(46);
	ctx.textAlign = "center";
	ctx.fillText(d.labels.brand.split("").join(String.fromCharCode(8202)), W / 2, y + 36);
	y += tall ? 74 : 56;

	// picture: takes whatever height is left
	const footer = tall ? 90 : 62;
	const heroH = H - y - footer - panelH - tilesH - gap * 2 - (showTopics ? 72 + gap + 8 : 0);
	ctx.save();
	rrect(ctx, pad, y, inner, heroH, 30);
	ctx.clip();
	ctx.fillStyle = "#a81c26";
	ctx.fillRect(pad, y, inner, heroH);
	if (tall) {
		const k = Math.max(inner / art.img.card.width, heroH / art.img.card.height);
		const w = art.img.card.width * k;
		ctx.drawImage(art.img.card, pad + (inner - w) / 2, y, w, art.img.card.height * k);
		ctx.drawImage(art.img.knot, pad + inner - 152, y, 132, 200);
	} else {
		const k = Math.max(inner / art.img.hero.width, heroH / art.img.hero.height);
		// the sun (520 px from the left in the picture) moves to the right, so the year has room next to it
		ctx.drawImage(art.img.hero, pad + inner - 270 - 520 * k, y + (heroH - art.img.hero.height * k) / 2, art.img.hero.width * k, art.img.hero.height * k);
	}
	const big = tall ? 208 : 184;
	ctx.font = title(big);
	const yearX = tall ? W / 2 : pad + 44;
	const yearY = tall ? y + heroH - 98 : y + heroH * 0.35;
	ctx.textAlign = tall ? "center" : "left";
	ctx.fillStyle = "#4d0a13";
	ctx.fillText(String(d.year), yearX + 6, yearY + 8);
	ctx.fillStyle = "#ffd35a";
	ctx.fillText(String(d.year), yearX, yearY);
	ctx.fillStyle = "#ffe3a8";
	ctx.font = text(32);
	ctx.fillText(d.labels.subtitle, tall ? W / 2 : pad + 48, yearY + (tall ? 62 : 58));
	ctx.restore();
	ctx.lineWidth = 6;
	ctx.strokeStyle = "#f2b233";
	rrect(ctx, pad + 3, y + 3, inner - 6, heroH - 6, 28);
	ctx.stroke();
	y += heroH + gap;

	// envelopes
	const tiles: [string, string][] = [[d.notes, d.labels.notes], [d.words, d.labels.words], [d.links, d.labels.links], [d.tags, d.labels.tags]];
	ctx.textAlign = "center";
	tiles.forEach(([v, l], i) => {
		const tx = pad + (i % cols) * (tw + gap);
		const ty = y + Math.floor(i / cols) * (th + gap);
		ctx.drawImage(art.img["envelope-s"], tx, ty, tw, th);
		const cx = tx + tw * 0.48;
		fitFont(ctx, v, tw * 0.8, Math.round(th * 0.21), (px) => `400 ${px}px "OW Number"`);
		ctx.fillStyle = "#2a0509";
		ctx.fillText(v, cx + 4, ty + th * 0.63 + 4);
		ctx.fillStyle = "#ffd35a";
		ctx.fillText(v, cx, ty + th * 0.63);
		ctx.fillStyle = "#fff0b5";
		fitFont(ctx, l.toUpperCase(), tw * 0.8, Math.max(16, Math.round(th * 0.12)), (px) => `400 ${px}px "OW Label"`);
		ctx.fillText(l.toUpperCase(), cx, ty + th * 0.8);
	});
	ctx.textAlign = "left";
	y += tilesH + gap;

	if (showTopics) {
		// pills share the width; long tags are shortened
		const pw = (inner - 20 * (d.topTags.length - 1)) / d.topTags.length;
		d.topTags.forEach((tag, i) => {
			const px = pad + i * (pw + 20);
			ctx.font = text(36);
			const label = fitText(ctx, "#" + tag, pw - 112);
			const w = ctx.measureText(label).width + 112;
			ctx.fillStyle = "#6d0f19";
			rrect(ctx, px, y, w, 72, 36);
			ctx.fill();
			ctx.fillStyle = "#ffd35a";
			ctx.beginPath();
			ctx.arc(px + 38, y + 36, 28, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#ffe9d2";
			ctx.fillText(label, px + 82, y + 48);
			ctx.fillStyle = "#5a0c14";
			ctx.font = text(30);
			ctx.textAlign = "center";
			ctx.fillText(String(i + 1), px + 38, y + 47);
			ctx.textAlign = "left";
		});
		y += 72 + gap + 8;
	}

	rrect(ctx, pad + 2, y + 2, inner - 4, panelH - 4, 24);
	ctx.fillStyle = "#4d0a13";
	ctx.fill();
	ctx.lineWidth = 4;
	ctx.stroke();
	heat(ctx, d, pad + 26, y + 26, inner - 52, { steps: ["#74101a", "#a83a30", "#e0523f", "#f2a02f", "#ffe08a"], ink: "#ffe9d2", font: text(24, 500), radius: 0 }, (s, tx, ty) => {
		ctx.font = title(42);
		ctx.fillStyle = "#ffc93f";
		ctx.fillText(s, tx, ty);
	});
	y += panelH;
	ctx.fillStyle = "#a05a4a";
	ctx.font = text(26, 500);
	ctx.textAlign = "center";
	ctx.fillText(d.labels.footer, W / 2, y + (tall ? 50 : 40));
	ctx.textAlign = "left";
}

function developer(ctx: Ctx, d: ShareData, ratio: ShareRatio, art: ThemeArt) {
	const [W, H] = SIZES[ratio];
	const [BLACK, DARK, VIOLET, GREEN, WHITE] = ["#0b0a10", "#241a3d", "#9b7bff", "#5cf2a0", "#ece8f7"];
	const tall = ratio === "9:16";
	const pad = 68;
	const inner = W - pad * 2;
	const mono = (px: number, w = 400) => `${w} ${px}px "OW Mono"`;
	const panelH = 52 + heatHeight(inner - 56) + 54;
	const cols = ratio === "1:1" ? 4 : 2;
	const gap = tall ? 24 : 16;
	const tw = (inner - gap * (cols - 1)) / cols;
	const th = ratio === "1:1" ? 118 : tall ? 166 : 136;
	const tilesH = (4 / cols) * th + (4 / cols - 1) * gap;
	const showTopics = tall && d.topTags.length > 0;
	const box = (x: number, y: number, w: number, h: number, fill: string, line: string) => {
		rrect(ctx, x + 1, y + 1, w - 2, h - 2, 6);
		ctx.fillStyle = fill;
		ctx.fill();
		ctx.lineWidth = 2;
		ctx.strokeStyle = line;
		ctx.stroke();
	};

	ctx.fillStyle = BLACK;
	ctx.fillRect(0, 0, W, H);
	const rain = art.img.rain;
	for (let ry = 0; ry < H; ry += rain.height * 2) for (let rx = 0; rx < W; rx += rain.width * 2) ctx.drawImage(rain, rx, ry, rain.width * 2, rain.height * 2);

	let y = tall ? 60 : 40;
	const footer = tall ? 180 : 62;
	const heroH = H - y - footer - panelH - tilesH - gap * 2 - (showTopics ? 68 + gap : 0);
	box(pad, y, inner, heroH, DARK, VIOLET);
	// desk with monitor and cat, standing on the lower edge
	const pic = tall ? art.img.card : art.img.desk;
	const picH = (pic.height * (inner - 4)) / pic.width;
	ctx.drawImage(pic, pad + 2, y + heroH - 2 - picH, inner - 4, picH);
	// title bar
	const barH = tall ? 72 : 56;
	ctx.fillStyle = BLACK;
	ctx.fillRect(pad + 2, y + 2, inner - 4, barH);
	ctx.fillStyle = VIOLET;
	ctx.fillRect(pad + 2, y + barH, inner - 4, 2);
	ctx.font = mono(26);
	ctx.fillText(`root@vault: ~/${d.year}`, pad + 30, y + barH / 2 + 10);
	ctx.textAlign = "right";
	ctx.fillText("[ _ x ]", pad + inner - 30, y + barH / 2 + 10);
	ctx.textAlign = "left";
	let ty = y + barH + (tall ? 62 : 46);
	const lx = pad + 42;
	if (ratio !== "1:1") {
		ctx.font = mono(28);
		ctx.fillStyle = GREEN;
		ctx.fillText("~ $", lx, ty);
		ctx.fillStyle = WHITE;
		ctx.fillText(`./wrapped --year ${d.year}`, lx + ctx.measureText("~ $ ").width, ty);
		ty += tall ? 44 : 26;
	}
	if (tall) {
		ctx.fillStyle = VIOLET;
		ctx.fillText(`[  ] ${d.notes} ${d.labels.notes}`, lx, ty);
		ctx.fillStyle = GREEN;
		ctx.fillText("ok", lx + ctx.measureText("[").width, ty);
		ty += 40;
	}
	const big = tall ? 144 : 120;
	ty += ratio === "1:1" ? 82 : big * 0.82;
	ctx.font = `400 ${big}px "OW Terminal"`;
	ctx.fillStyle = GREEN;
	ctx.fillText(String(d.year), lx, ty);
	ctx.fillRect(lx + ctx.measureText(String(d.year)).width + 22, ty - big * 0.68, big * 0.3, big * 0.68);
	ctx.fillStyle = WHITE;
	ctx.font = mono(28);
	ctx.fillText(d.labels.subtitle, lx, ty + 50);
	y += heroH + gap;

	const tiles: [string, string][] = [[d.notes, d.labels.notes], [d.words, d.labels.words], [d.links, d.labels.links], [d.tags, d.labels.tags]];
	tiles.forEach(([v, l], i) => {
		const tx = pad + (i % cols) * (tw + gap);
		const oy = y + Math.floor(i / cols) * (th + gap);
		const even = i % 2 === 0;
		box(tx, oy, tw, th, BLACK, even ? GREEN : VIOLET);
		ctx.fillStyle = even ? GREEN : WHITE;
		const side = cols === 4 ? 22 : 36;
		fitFont(ctx, v, tw - side * 2, cols === 4 ? 48 : 68, (px) => `400 ${px}px "OW Terminal"`);
		ctx.fillText(v, tx + side, oy + th * 0.53);
		ctx.fillStyle = VIOLET;
		ctx.font = mono(cols === 4 ? 24 : 28);
		ctx.fillText(l, tx + side, oy + th - (tall ? 34 : 22));
	});
	y += tilesH + gap;

	if (showTopics) {
		const pw = (inner - 20 * (d.topTags.length - 1)) / d.topTags.length;
		d.topTags.forEach((tag, i) => {
			const px = pad + i * (pw + 20);
			ctx.fillStyle = DARK;
			rrect(ctx, px, y, pw, 68, 6);
			ctx.fill();
			ctx.font = mono(30);
			ctx.fillStyle = GREEN;
			ctx.fillText(String(i + 1), px + 24, y + 44);
			ctx.fillStyle = WHITE;
			ctx.fillText(fitText(ctx, "#" + tag, pw - 80), px + 58, y + 44);
		});
		y += 68 + gap;
	}

	box(pad, y, inner, panelH, BLACK, DARK);
	heat(ctx, d, pad + 28, y + 28, inner - 56, { steps: [DARK, "#5b4895", VIOLET, GREEN, WHITE], ink: WHITE, font: mono(24), radius: 3 }, (s, hx, hy) => {
		ctx.font = mono(28, 700);
		ctx.fillStyle = WHITE;
		ctx.fillText(s, hx, hy);
	});
	y += panelH;
	ctx.fillStyle = VIOLET;
	ctx.font = mono(24);
	ctx.textAlign = "center";
	const fw = ctx.measureText(d.labels.footer).width;
	ctx.fillStyle = BLACK;
	ctx.fillRect(W / 2 - fw / 2 - 12, y + 18, fw + 24, 36);
	ctx.fillStyle = VIOLET;
	ctx.fillText(d.labels.footer, W / 2, y + 44);
	ctx.textAlign = "left";
}

function writing(ctx: Ctx, d: ShareData, ratio: ShareRatio, art: ThemeArt) {
	const [W, H] = SIZES[ratio];
	const [INK, SOFT, PALE] = ["#1d1a17", "#6b5d4c", "#c9c5b6"];
	const tall = ratio === "9:16";
	const pad = 76;
	const print = (px: number, italic = false) => `${italic ? "italic " : ""}400 ${px}px "OW Print"`;
	const hand = (px: number) => `400 ${px}px "OW Hand"`;
	const shadow = (color: string, blur: number, y: number) => {
		ctx.shadowColor = color;
		ctx.shadowBlur = blur;
		ctx.shadowOffsetY = y;
	};
	const tiled = (img: HTMLImageElement, y: number, h: number) => {
		ctx.save();
		ctx.beginPath();
		ctx.rect(0, y, W, h);
		ctx.clip();
		for (let ty = y; ty < y + h; ty += img.height) for (let tx = 0; tx < W; tx += img.width) ctx.drawImage(img, tx, ty);
		ctx.restore();
	};
	/** the postmark in dark ink */
	const mark = createEl("canvas");
	mark.width = art.img["mark-a"].width;
	mark.height = art.img["mark-a"].height;
	const mctx = mark.getContext("2d");
	if (mctx) {
		mctx.drawImage(art.img["mark-a"], 0, 0);
		mctx.globalCompositeOperation = "source-in";
		mctx.fillStyle = "#1a1614";
		mctx.fillRect(0, 0, mark.width, mark.height);
	}
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = "high";

	const panelH = (tall ? 58 : 34) + 52 + heatHeight(W - pad * 2) + (tall ? 200 : 66);
	const stampH = tall ? 196 : ratio === "4:5" ? 164 : 132;
	const statsH = stampH + (tall ? 128 : 104);
	const showTopics = tall && d.topTags.length > 0;
	const topicsH = showTopics ? 190 : 0;
	const heroH = H - panelH - statsH - topicsH - (tall ? 60 : 34);

	// paper, and gothic arches that fade into it
	ctx.fillStyle = "#ecebe8";
	ctx.fillRect(0, 0, W, H);
	tiled(art.img.paper, 0, H - panelH);
	const arches = art.img.arches;
	const ah = Math.min((arches.height * W) / arches.width, heroH);
	ctx.drawImage(arches, 0, 0, arches.width, (ah * arches.width) / W, 0, 0, W, ah);
	const fade = ctx.createLinearGradient(0, ah * 0.55, 0, ah + 1);
	fade.addColorStop(0, "#ecebe800");
	fade.addColorStop(1, "#ecebe8");
	ctx.fillStyle = fade;
	ctx.fillRect(0, ah * 0.55, W, ah * 0.45 + 2);

	// the cover, slightly turned
	const letter = art.img.letter;
	const top = tall ? 150 : 44;
	const lh = Math.min((868 * letter.height) / letter.width, heroH - top - 34);
	const lw = (lh * letter.width) / letter.height;
	ctx.save();
	ctx.translate(W / 2, heroH - 34 - lh / 2);
	ctx.rotate(-0.012);
	shadow("#000000b0", 60, 30);
	ctx.drawImage(letter, -lw / 2, -lh / 2, lw, lh);
	shadow("transparent", 0, 0);
	ctx.textAlign = "center";
	ctx.fillStyle = INK;
	fitFont(ctx, d.labels.subtitle, lw * 0.44, Math.round(lw * 0.068), hand);
	ctx.fillText(d.labels.subtitle, 0, -lh * 0.115);
	ctx.font = print(Math.round(lw * 0.19));
	ctx.fillText(String(d.year), 0, lh * 0.1);
	ctx.restore();

	// four cancelled stamps
	let y = heroH + (tall ? 20 : 0);
	const colW = (W - pad * 2 + 40) / 4;
	const stamps: [string, string, string, number, number, number][] = [
		["green", d.notes, d.labels.notes, 10, 14, 6],
		["brown", d.words, d.labels.words, -35, 0, 0],
		["gold", d.links, d.labels.links, 50, 28, 26],
		["jeff", d.tags, d.labels.tags, -12, -24, -14],
	];
	stamps.forEach(([name, v, l, turn, dx, dy], i) => {
		const cx = pad - 20 + colW * (i + 0.5);
		const img = art.img[name];
		const h = name === "gold" ? stampH * 0.93 : stampH;
		const w = (h * img.width) / img.height;
		shadow("#1e160e90", 10, 4);
		ctx.drawImage(img, cx - w / 2, y + stampH - h, w, h);
		shadow("transparent", 0, 0);
		const m = stampH * 0.7;
		ctx.save();
		ctx.globalAlpha = 0.8;
		ctx.translate(cx + (dx * stampH) / 196, y + stampH * 0.54 + (dy * stampH) / 196);
		ctx.rotate((turn * Math.PI) / 180);
		ctx.drawImage(mark, -m / 2, -m / 2, m, m);
		ctx.restore();
		ctx.textAlign = "center";
		ctx.fillStyle = INK;
		fitFont(ctx, v, colW - 14, tall ? 66 : 54, print);
		ctx.fillText(v, cx, y + stampH + (tall ? 78 : 62));
		ctx.fillStyle = SOFT;
		fitFont(ctx, l, colW - 14, tall ? 35 : 30, (px) => print(px, true));
		ctx.fillText(l, cx, y + stampH + (tall ? 116 : 94));
	});
	y += statsH;

	if (showTopics) {
		const tw = (W - pad * 2) / d.topTags.length;
		ctx.fillStyle = INK;
		d.topTags.forEach((tag, i) => {
			const label = "#" + tag;
			fitFont(ctx, label, tw - 30, 84, hand);
			ctx.fillText(fitText(ctx, label, tw - 10), pad + tw * (i + 0.5), y + 112);
		});
	}
	ctx.textAlign = "left";

	// the year on dark green
	y = H - panelH;
	shadow("#1a120a90", 28, -4);
	ctx.fillStyle = "#0e1f18";
	ctx.fillRect(0, y, W, panelH);
	shadow("transparent", 0, 0);
	tiled(art.img.felt, y, panelH);
	y += tall ? 58 : 34;
	heat(ctx, d, pad, y, W - pad * 2, { steps: ["#6f7a72", "#7d8078", "#a9a698", PALE, "#f4f2ea"], ink: PALE, font: print(29), radius: 10, dots: true }, (s, hx, hy) => {
		ctx.font = print(48, true);
		ctx.fillStyle = PALE;
		ctx.fillText(s, hx, hy);
	});
	ctx.fillStyle = "#a9a698";
	ctx.font = print(tall ? 30 : 26);
	ctx.textAlign = "center";
	ctx.fillText(d.labels.footer, W / 2, y + 52 + heatHeight(W - pad * 2) + (tall ? 80 : 44));
	ctx.textAlign = "left";
}
