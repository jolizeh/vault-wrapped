export function countWords(text: string): number {
	const body = text
		.replace(/^---\n[\s\S]*?\n---\n?/, "") // frontmatter
		.replace(/```[\s\S]*?```/g, " ") // code blocks
		.replace(/%%[\s\S]*?%%/g, " ") // comments
		.replace(/!?\[\[([^\]|]*\|)?([^\]]*)\]\]/g, "$2") // wikilinks -> alias/name
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"); // md links -> text
	const m = body.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu);
	return m ? m.length : 0;
}
