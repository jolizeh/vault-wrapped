/**
 * Developer mode: which software role a code block belongs to, and which role a whole year adds up to.
 * Pure functions, no dependencies. The text of a block is only searched for a few typical words, never run or stored.
 */
import { CodeStyleId, CodeTypeId, RoleId } from "./types";

/** Default role of a language (normalised keys, see code.ts). Languages that say nothing about a role (JSON, Markdown, regex …) are missing on purpose. */
const LANG_ROLE: Record<string, RoleId> = {};
const put = (role: RoleId, langs: string) => langs.split(" ").forEach((l) => (LANG_ROLE[l] = role));
put("frontend", "javascript typescript html css vue svelte astro handlebars pug");
put("backend", "java go csharp fsharp php ruby python scala elixir erlang clojure haskell perl http graphql protobuf proto prisma");
put("mobile", "swift kotlin dart objective-c");
put("devops", "shell powershell yaml docker terraform bicep toml nix nginx apache caddyfile makefile make jenkinsfile groovy systemd promql puppet ansible helm");
put("data", "sql dbt cypher sparql mongodb hiveql spark");
put("ml", "r julia matlab octave stata jupyter");
put("systems", "c cpp rust zig asm assembly nasm armasm arduino ino verilog vhdl systemverilog cuda ada fortran");
put("security", "yara sigma snort suricata");
put("qa", "gherkin feature cucumber robot robotframework");
put("architect", "mermaid plantuml puml uml d2 dot graphviz c4 structurizr");

/** Typical content beats the language: a Python block with pandas is data science, one with FastAPI is backend. First hit wins. */
const SIGNALS: [RoleId, RegExp][] = [
	["security", /\bCVE-\d{4}-\d{4,}|(^|[\s|;&(])(nmap|sqlmap|hashcat|gobuster|ffuf|nikto|msfconsole|msfvenom|tcpdump|tshark|semgrep|trivy)\s+\S/m],
	["qa", /\b(describe|it)\(\s*["'`]|\bexpect\([^\n]*\)\.(not\.|to|resolves|rejects)|\bimport pytest\b|\bpytest\.|\bunittest\b|\bassert(Equals|That|Throws)\(|\bcy\.(get|visit|intercept)\(|\bfrom ["']@playwright\/test["']/],
	["ml", /^\s*(import|from)\s+(pandas|numpy|sklearn|torch|tensorflow|keras|xgboost|lightgbm|transformers|matplotlib|seaborn|scipy|polars|jax)\b/m],
	["data", /^\s*(import|from)\s+(pyspark|airflow|dagster|prefect|dbt)\b|\{\{\s*(ref|source)\(/m],
	["mobile", /["']react-native["']|@Composable\b|\bimport android[x]?\.|package:flutter\//],
	["systems", /\bvoid\s+setup\s*\(\s*\)|\b(pinMode|digitalWrite)\(|^\s*(import|from)\s+machine\b|#include\s*</m],
	["backend", /^\s*(import|from)\s+(fastapi|flask|django|sqlalchemy)\b|["'](express|fastify|koa|@nestjs\/[\w-]+|@prisma\/client|node:http|pg|mongoose)["']|@(RestController|GetMapping|PostMapping|RequestMapping|SpringBootApplication)\b|\b(app|router)\.(get|post|put|patch|delete)\(\s*["'`]\//m],
	["devops", /(^|[\s|;&$])(kubectl|docker|docker-compose|podman|terraform|helm|ansible-playbook|systemctl)\s+\w|^apiVersion:\s*\S/m],
];

/** Blocks in these languages keep their role: a diagram that mentions Docker stays a diagram. */
const FIXED = new Set<RoleId>(["architect", "security", "qa"]);

/** Role of one block, or null when neither its language nor its content says anything. */
export function blockRole(lang: string, text: string): RoleId | null {
	const byLang = LANG_ROLE[lang] ?? null;
	if (byLang && FIXED.has(byLang)) return byLang;
	for (const [role, re] of SIGNALS) if (re.test(text)) return role;
	return byLang;
}

/** Order on the cards ("No. 05 / 12") and in "How this was counted". */
export const TYPE_ORDER: CodeTypeId[] = ["frontend", "backend", "fullstack", "mobile", "devops", "data", "ml", "systems", "security", "qa", "architect", "generalist"];

/** Fewer blocks with a role than this in a year: no card (too little to say anything). */
export const ROLE_MIN_BLOCKS = 5;
/** One role this strong gives the year its name. */
const TOP_SHARE = 0.4;
/** Tests, diagrams and security tools always sit next to other code, so a quarter is already a lot. Same bar for both halves of full-stack. */
const SIDE_SHARE = 0.25;

/** The year's role from the number of blocks per role. */
export function codeRole(roles: Partial<Record<RoleId, number>>): CodeTypeId | null {
	const total = Object.values(roles).reduce((a, b) => a + b, 0);
	if (total < ROLE_MIN_BLOCKS) return null;
	const share = (r: RoleId) => (roles[r] ?? 0) / total;
	const best = (rs: RoleId[]) => [...rs].sort((a, b) => share(b) - share(a))[0];
	const side = best(["security", "qa", "architect"]);
	if (share(side) >= SIDE_SHARE) return side;
	if (share("frontend") >= SIDE_SHARE && share("backend") >= SIDE_SHARE) return "fullstack";
	const top = best(["frontend", "backend", "mobile", "devops", "data", "ml", "systems"]);
	return share(top) >= TOP_SHARE ? top : "generalist";
}

/** How the code is written down: from the text around it and the length of the blocks. */
export function codeStyle(avgLines: number, wordsPerBlock: number): CodeStyleId {
	if (wordsPerBlock >= 120) return "docs";
	if (avgLines >= 30) return "monolith";
	if (avgLines <= 4) return "oneliner";
	return "snippets";
}
