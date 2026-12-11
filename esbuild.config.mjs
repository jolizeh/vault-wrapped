import esbuild from "esbuild";
import builtins from "module";
const prod = process.argv[2] === "production";
await esbuild.build({
	entryPoints: ["src/main.ts"], bundle: true, format: "cjs", target: "es2020", outfile: "main.js",
	external: ["obsidian", "electron", "@codemirror/*", "@lezer/*", ...builtins.builtinModules],
	sourcemap: prod ? false : "inline", minify: prod, logLevel: "info",
});
