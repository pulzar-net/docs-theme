// Moves every inline <script> of a built site into a file of its own, so the
// site runs under a Content-Security-Policy of `script-src 'self'` with no
// hashes or 'unsafe-inline'. Starlight and Astro render small scripts inline
// (the theme, the sidebar's state, the search shortcut, components' module
// scripts); a strict policy blocks them all.
//
// Each script becomes /<base>/_astro/inline.<hash>.js, named by its content so
// it caches like the build's other assets, and the tag keeps its other
// attributes: a classic script still runs where it stood, before the page
// paints, and a module script stays a module. parse5 gives each script's
// position in the original HTML, which is spliced, not re-serialized.

import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';

async function* htmlFiles(dir) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* htmlFiles(path);
		else if (entry.name.endsWith('.html')) yield path;
	}
}

function* scripts(node) {
	if (node.nodeName === 'script') yield node;
	for (const child of node.childNodes ?? []) yield* scripts(child);
	if (node.content) yield* scripts(node.content); // <template>
}

const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

/**
 * @param {URL} dir the build's output directory (astro:build:done's `dir`)
 * @param {string} base the site's base path, such as "/docs"
 * @returns {Promise<number>} how many scripts were moved
 */
export async function externalizeScripts(dir, base) {
	const root = fileURLToPath(dir);
	const assets = join(root, '_astro');
	const prefix = `${base.replace(/\/$/, '')}/_astro`;
	const written = new Set();
	let moved = 0;
	await mkdir(assets, { recursive: true });
	for await (const file of htmlFiles(root)) {
		const html = await readFile(file, 'utf8');
		const edits = [];
		for (const node of scripts(parse(html, { sourceCodeLocationInfo: true }))) {
			const attrs = node.attrs;
			const type = attrs.find((a) => a.name === 'type')?.value;
			// Only scripts that run: not JSON, templates or ones already loaded by src.
			if (attrs.some((a) => a.name === 'src')) continue;
			if (type && type !== 'module' && type !== 'text/javascript') continue;
			const body = node.childNodes.map((c) => c.value ?? '').join('');
			if (!body.trim()) continue;
			const name = `inline.${createHash('sha256').update(body).digest('base64url').slice(0, 12)}.js`;
			if (!written.has(name)) {
				await writeFile(join(assets, name), body);
				written.add(name);
			}
			const kept = attrs.map((a) => (a.value === '' ? ` ${a.name}` : ` ${a.name}="${escape(a.value)}"`)).join('');
			const { startOffset, endOffset } = node.sourceCodeLocation;
			edits.push({ startOffset, endOffset, tag: `<script${kept} src="${prefix}/${name}"></script>` });
		}
		if (!edits.length) continue;
		let out = html;
		for (const edit of edits.reverse()) out = out.slice(0, edit.startOffset) + edit.tag + out.slice(edit.endOffset);
		await writeFile(file, out);
		moved += edits.length;
	}
	return moved;
}
