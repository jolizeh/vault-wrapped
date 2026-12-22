/**
 * Share card ("story image") drawn on a 2D canvas. Pure drawing code: works with the
 * browser canvas inside Obsidian and with a Node canvas in tests. See PROZESS-LOG D22.
 */
import type { ThemedPalette } from "./themeart";

export type ShareRatio = "9:16" | "4:5" | "1:1";
export type SharePalette = ColourPalette | ThemedPalette;
export type ColourPalette = "pastel" | "midnight" | "peach" | "sage";

export interface ShareData {
	year: number;
	notes: string;
	words: string;
	links: string;
	tags: string;
	topTags: string[]; // up to 3, without '#'
	/** new notes per day (YYYY-MM-DD); null when dates look unreliable → note-length bars instead */
	dayCounts: Record<string, number> | null;
	lengthBuckets: [number, number, number, number];
	labels: {
		brand: string; // "VAULT WRAPPED"
		subtitle: string; // "Your year in notes"
		notes: string;
		words: string;
		links: string;
		tags: string;
		topics: string; // "Top topics"
		heat: string; // "Your year, day by day"
		less: string;
		more: string;
		lengths: string; // "Your note lengths"
		lengthLabels: [string, string, string, string];
		footer: string; // "Made with Vault Wrapped"
	};
}

interface Pal {
	bg: string;
	ink: string;
	muted: string;
	stripes: [string, string, string, string];
	tiles: [string, string, string, string];
	tileInk: string;
	panel: string;
	panelInk: string;
	accent: string;
	empty: string;
}

export const PALETTES: Record<ColourPalette, Pal> = {
	pastel: {
		bg: "#FBF8F3", ink: "#2B2A33", muted: "#5E5B6B",
		stripes: ["#F6D6C8", "#F3E7B8", "#CFE3D2", "#DCD3F0"],
		tiles: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"], tileInk: "#2B2A33",
		panel: "#DCD3F0", panelInk: "#2B2A33", accent: "#8C7BC9", empty: "rgba(255,255,255,0.6)",
	},
	midnight: {
		bg: "#1C1B22", ink: "#F4F1EA", muted: "#B9B5C6",
		stripes: ["#F6D6C8", "#F3E7B8", "#CFE3D2", "#DCD3F0"],
		tiles: ["#2A2933", "#2A2933", "#2A2933", "#2A2933"], tileInk: "#F4F1EA",
		panel: "#2A2933", panelInk: "#F4F1EA", accent: "#B7A8F0", empty: "rgba(255,255,255,0.07)",
	},
	peach: {
		bg: "#F6D6C8", ink: "#2B2A33", muted: "#5E4B45",
		stripes: ["#FBE9E1", "#F3E7B8", "#FBE9E1", "#F3E7B8"],
		tiles: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"], tileInk: "#2B2A33",
		panel: "#FFF6F1", panelInk: "#2B2A33", accent: "#D9826A", empty: "rgba(217,130,106,0.1)",
	},
	sage: {
		bg: "#CFE3D2", ink: "#22302A", muted: "#43564B",
		stripes: ["#E6F0E8", "#F3E7B8", "#E6F0E8", "#DCD3F0"],
		tiles: ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"], tileInk: "#22302A",
		panel: "#F2F7F3", panelInk: "#22302A", accent: "#5D8C69", empty: "rgba(93,140,105,0.1)",
	},
};

export const SIZES: Record<ShareRatio, [number, number]> = { "9:16": [1080, 1920], "4:5": [1080, 1350], "1:1": [1080, 1080] };

const FONT = `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`;

type Ctx = CanvasRenderingContext2D;

export function rrect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + w, y, x + w, y + h, r);
	ctx.arcTo(x + w, y + h, x, y + h, r);
	ctx.arcTo(x, y + h, x, y, r);
	ctx.arcTo(x, y, x + w, y, r);
	ctx.closePath();
}

export function fitText(ctx: Ctx, text: string, maxW: number): string {
	if (ctx.measureText(text).width <= maxW) return text;
	let t = text;
	while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
	return t + "…";
}

/** Draws the card. Canvas must already be sized to SIZES[ratio]. */
export function drawShareCard(ctx: Ctx, d: ShareData, ratio: ShareRatio, palette: ColourPalette) {
	const p = PALETTES[palette];
	const [W, H] = SIZES[ratio];
	const pad = 72;
	const inner = W - pad * 2;
	const gap = ratio === "9:16" ? 40 : 28;

	// fixed section heights per format; the hero takes the rest
	const brandH = 44;
	const tileH = ratio === "9:16" ? 210 : ratio === "4:5" ? 175 : 128;
	const tilesH = tileH * 2 + 24;
	const showTopics = ratio === "9:16" && d.topTags.length > 0;
	const topicsH = showTopics ? 70 + d.topTags.length * 70 : 0;
	// heatmap panel: 53 week columns across the inner width
	const cell = (inner - 48 - 52 * 3) / 53;
	const heatGridH = cell * 7 + 3 * 6;
	const personaH = Math.round(heatGridH + 48 + 56);
	const footerH = 40;
	const sections = [brandH, tilesH, personaH, footerH].concat(showTopics ? [topicsH] : []);
	const fixed = sections.reduce((a, b) => a + b, 0) + gap * sections.length;
	const heroH = Math.max(220, Math.min(560, H - pad * 2 - fixed));

	// background
	ctx.fillStyle = p.bg;
	ctx.fillRect(0, 0, W, H);
	ctx.textBaseline = "alphabetic";

	let y = pad;
	// brand line
	ctx.fillStyle = p.muted;
	ctx.font = `600 30px ${FONT}`;
	ctx.fillText(d.labels.brand.split("").join(String.fromCharCode(8202)), pad, y + 32);
	y += brandH + gap;

	// hero with pastel stripes
	ctx.save();
	rrect(ctx, pad, y, inner, heroH, 40);
	ctx.clip();
	p.stripes.forEach((c, i) => {
		ctx.fillStyle = c;
		ctx.fillRect(pad, y + (heroH / 4) * i, inner, heroH / 4 + 1);
	});
	ctx.restore();
	const yearSize = Math.round(Math.min(300, heroH * 0.55));
	ctx.fillStyle = "#2B2A33";
	ctx.font = `800 ${yearSize}px ${FONT}`;
	ctx.fillText(String(d.year), pad + 44, y + heroH - 56 - 44);
	ctx.font = `500 40px ${FONT}`;
	ctx.fillText(d.labels.subtitle, pad + 50, y + heroH - 44);
	y += heroH + gap;

	// 2x2 stat tiles
	const tw = (inner - 24) / 2;
	const tiles: [string, string][] = [[d.notes, d.labels.notes], [d.words, d.labels.words], [d.links, d.labels.links], [d.tags, d.labels.tags]];
	tiles.forEach(([v, l], i) => {
		const tx = pad + (i % 2) * (tw + 24);
		const ty = y + Math.floor(i / 2) * (tileH + 24);
		rrect(ctx, tx, ty, tw, tileH, 28);
		ctx.fillStyle = p.tiles[i];
		ctx.fill();
		ctx.fillStyle = p.tileInk;
		const vs = Math.round(tileH * 0.38);
		ctx.font = `800 ${vs}px ${FONT}`;
		ctx.fillText(fitText(ctx, v, tw - 72), tx + 36, ty + 30 + vs * 0.85);
		ctx.globalAlpha = 0.75;
		ctx.font = `500 ${Math.round(tileH * 0.16)}px ${FONT}`;
		ctx.fillText(l, tx + 36, ty + tileH - 28);
		ctx.globalAlpha = 1;
	});
	y += tilesH + gap;

	// top topics
	if (showTopics) {
		ctx.fillStyle = p.ink;
		ctx.font = `700 38px ${FONT}`;
		ctx.fillText(d.labels.topics, pad, y + 40);
		d.topTags.forEach((tag, i) => {
			const ry = y + 70 + i * 70;
			ctx.beginPath();
			ctx.arc(pad + 26, ry + 34, 26, 0, Math.PI * 2);
			ctx.fillStyle = p.stripes[i];
			ctx.fill();
			ctx.fillStyle = "#2B2A33";
			ctx.font = `700 28px ${FONT}`;
			ctx.textAlign = "center";
			ctx.fillText(String(i + 1), pad + 26, ry + 44);
			ctx.textAlign = "left";
			ctx.fillStyle = p.ink;
			ctx.font = `500 36px ${FONT}`;
			ctx.fillText(fitText(ctx, "#" + tag, inner - 80), pad + 76, ry + 47);
		});
		y += topicsH + gap;
	}

	// heatmap panel (or note-length bars when dates are unreliable)
	rrect(ctx, pad, y, inner, personaH, 36);
	ctx.fillStyle = p.panel;
	ctx.fill();
	ctx.fillStyle = p.panelInk;
	ctx.font = `700 32px ${FONT}`;
	const px = pad + 24;
	if (d.dayCounts) {
		ctx.fillText(d.labels.heat, px, y + 52);
		const counts = d.dayCounts;
		const max = Math.max(1, ...Object.values(counts));
		const jan1 = new Date(d.year, 0, 1, 12);
		const offset = (jan1.getDay() + 6) % 7; // Monday = row 0
		const gy = y + 76;
		const days = (new Date(d.year, 11, 31, 12).getTime() - jan1.getTime()) / 86400000 + 1;
		for (let i = 0; i < days; i++) {
			const dt = new Date(jan1.getTime() + i * 86400000);
			const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
			const v = counts[key] ?? 0;
			const col = Math.floor((i + offset) / 7);
			const row = (i + offset) % 7;
			ctx.fillStyle = v === 0 ? p.empty : p.accent;
			ctx.globalAlpha = v === 0 ? 1 : 0.3 + 0.7 * Math.min(1, v / max);
			rrect(ctx, px + col * (cell + 3), gy + row * (cell + 3), cell, cell, 3);
			ctx.fill();
			ctx.globalAlpha = 1;
		}
		// legend
		ctx.font = `500 22px ${FONT}`;
		ctx.fillStyle = p.panelInk;
		ctx.globalAlpha = 0.7;
		const lx = pad + inner - 24;
		ctx.textAlign = "right";
		const moreW = ctx.measureText(d.labels.more).width;
		ctx.fillText(d.labels.more, lx, y + 50);
		const sw = 18;
		for (let k = 3; k >= 0; k--) {
			ctx.globalAlpha = 0.3 + 0.7 * (k / 3);
			ctx.fillStyle = p.accent;
			rrect(ctx, lx - moreW - 10 - (4 - k) * (sw + 4), y + 34, sw, sw, 3);
			ctx.fill();
		}
		ctx.globalAlpha = 0.7;
		ctx.fillStyle = p.panelInk;
		ctx.fillText(d.labels.less, lx - moreW - 10 - 4 * (sw + 4) - 8, y + 50);
		ctx.globalAlpha = 1;
		ctx.textAlign = "left";
	} else {
		ctx.fillText(d.labels.lengths, px, y + 52);
		const total = Math.max(1, ...d.lengthBuckets);
		const rowH = (personaH - 76 - 24) / 4;
		const labelW = 170;
		d.lengthBuckets.forEach((v, i) => {
			const ry = y + 76 + i * rowH;
			ctx.fillStyle = p.panelInk;
			ctx.globalAlpha = 0.75;
			ctx.font = `500 24px ${FONT}`;
			ctx.fillText(d.labels.lengthLabels[i], px, ry + rowH / 2 + 8);
			ctx.globalAlpha = 1;
			const bw = Math.max(8, ((inner - 48 - labelW - 70) * v) / total);
			rrect(ctx, px + labelW, ry + rowH * 0.2, bw, rowH * 0.6, rowH * 0.3);
			ctx.fillStyle = p.accent;
			ctx.fill();
			ctx.fillStyle = p.panelInk;
			ctx.font = `700 24px ${FONT}`;
			ctx.fillText(String(v), px + labelW + bw + 12, ry + rowH / 2 + 8);
		});
	}
	y += personaH + gap;

	// footer
	ctx.fillStyle = p.muted;
	ctx.font = `500 26px ${FONT}`;
	ctx.textAlign = "center";
	ctx.fillText(d.labels.footer, W / 2, Math.min(H - pad + 10, y + 30));
	ctx.textAlign = "left";
}
