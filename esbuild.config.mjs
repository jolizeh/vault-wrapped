import esbuild from "esbuild";
import builtins from "module";
import fs from "node:fs";
const prod = process.argv[2] === "production";

/**
 * styles.css = styles/base.css + one file per design. Obsidian only loads main.js, manifest.json and styles.css,
 * so pictures and fonts from assets/ are written into the CSS as data URLs (nothing is ever loaded from the internet).
 * Notation in the design files: "&" = the recap in that design, "%name" = callout "wrapped-name", "asset(file)" = data URL.
 */
const MIME = { png: "image/png", webp: "image/webp", woff2: "font/woff2" };
const asset = (file) => `url("data:${MIME[file.split(".").pop()]};base64,${fs.readFileSync(`assets/${file}`, "base64")}")`;
const design = (name) =>
	fs
		.readFileSync(`styles/${name}.css`, "utf8")
		.replace(/^\/\*[\s\S]*?\*\/\n/, `/* ===== Design "${name}" (source: styles/${name}.css) ===== */\n`)
		.replace(/&/g, `.obsidian-wrapped.ow-${name}:not(#ow-none):not(#ow-page):not(#ow-theme)`)
		.replace(/%([a-z]+)(?=[\s,:.{>])/g, '.callout[data-callout="wrapped-$1"]')
		.replace(/asset\(([\w.-]+)\)/g, (_, f) => asset(f));
const shared = `/*! Embedded fonts (SIL Open Font License 1.1, https://openfontlicense.org), subset and renamed: Nunito (c) 2014 The Nunito Project Authors; Jersey 15 (c) 2023 The Soft Type Project Authors; Press Start 2P (c) 2012 The Press Start 2P Project Authors, Reserved Font Name "Press Start 2P"; Silkscreen (c) 2001 The Silkscreen Project Authors; JetBrains Mono (c) 2020 The JetBrains Mono Project Authors; Departure Mono (c) 2022-2024 Helena Zhang; IM FELL Double Pica (c) 2007 Igino Marini, Reserved Font Name "IM FELL Double Pica Roman"; Herr Von Muellerhoff (c) 2004 Alejandro Paul, Reserved Font Name "Herr Von Mullerhoff". Horse, stamps, letters and drawings: Smithsonian Open Access, CC0. Details: THIRD-PARTY.md in the repository. */
@font-face { font-family: "OW Block"; src: ${asset("font-block.woff2")} format("woff2"); }\n`;
const css = [fs.readFileSync("styles/base.css", "utf8"), shared, design("horse"), design("developer"), design("writing")].join("\n");
// Minified to save space; the licence notice (/*! ... */) stays. Readable sources are in styles/.
fs.writeFileSync("styles.css", (await esbuild.transform(css, { loader: "css", minify: true, legalComments: "inline" })).code);

await esbuild.build({
	entryPoints: ["src/main.ts"], bundle: true, format: "cjs", target: "es2020", outfile: "main.js",
	external: ["obsidian", "electron", "@codemirror/*", "@lezer/*", ...builtins.builtinModules],
	sourcemap: prod ? false : "inline", minify: prod, logLevel: "info",
});
