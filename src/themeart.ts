/**
 * Pictures and fonts of the designs for the share card. They live in styles.css (as data URLs), so nothing is stored twice:
 * an invisible element with the design's class gives us the CSS variables, the canvas gets the pictures from there.
 */
export type ThemedPalette = "horse" | "developer" | "writing";

export interface ThemeArt {
	img: Record<string, HTMLImageElement>;
}

const PICTURES: Record<ThemedPalette, string[]> = {
	horse: ["hero", "card", "envelope-s", "knot"],
	developer: ["desk", "card", "rain"],
	writing: ["letter", "arches", "paper", "felt", "green", "brown", "gold", "jeff", "mark-a"],
};
const FONTS: Record<ThemedPalette, string[]> = {
	horse: ['400 20px "OW Title"', '700 20px "OW Text"', '400 20px "OW Number"', '400 20px "OW Label"'],
	developer: ['400 20px "OW Mono"', '700 20px "OW Mono"', '400 20px "OW Terminal"'],
	writing: ['400 20px "OW Print"', 'italic 400 20px "OW Print"', '400 20px "OW Hand"'],
};

export const isThemed = (p: string): p is ThemedPalette => p in PICTURES;

export async function loadThemeArt(theme: ThemedPalette): Promise<ThemeArt> {
	const probe = document.body.createDiv({ cls: `ow-${theme} ow-art-probe` });
	const img: ThemeArt["img"] = {};
	try {
		const css = getComputedStyle(probe);
		await Promise.all(
			PICTURES[theme].map(async (name) => {
				const src = /url\(["']?(data:[^"')]+)/.exec(css.getPropertyValue(`--ow-i-${name}`))?.[1];
				if (!src) throw new Error(`picture "${name}" is missing in styles.css`);
				const el = new Image();
				el.src = src;
				await el.decode();
				img[name] = el;
			}),
		);
		// "ä1" makes sure the needed glyphs are ready before the canvas draws text
		await Promise.all(FONTS[theme].map((f) => document.fonts.load(f, "Aä1")));
	} finally {
		probe.remove();
	}
	return { img };
}
