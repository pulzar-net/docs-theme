/**
 * @pulzr/docs-theme: one Starlight look for every Pulzr docs site, the
 * open-source projects' and the Pulzr app's alike. Spread its plugins into a
 * Starlight site:
 *
 *   import { pulzarPlugins } from '@pulzr/docs-theme';
 *   starlight({ title: 'zigbee-bridge', plugins: pulzarPlugins({ project: 'zigbee-bridge' }) })
 *
 * It sets the brand (mark, wordmark, colors from @pulzr/ui's tokens, light
 * and dark from the browser), the chrome (a header bar with the site's tabs,
 * search at the head of the sidebar, a page title with breadcrumbs and a copy
 * of the page's Markdown, no footer), the API reference page (Scalar, for
 * OpenAPI and AsyncAPI documents), and internal link validation.
 * Components for pages are in '@pulzr/docs-theme/components'.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import starlightLinksValidator from 'starlight-links-validator';
import starlightSidebarTopics from 'starlight-sidebar-topics';
import { projects, areas, site as home } from './projects.mjs';
import { isSatteriProcessor } from '@astrojs/markdown-satteri';
import { statusBadgesPlugin } from './status-badges.mjs';
import { externalizeScripts } from './external-scripts.mjs';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

/**
 * @typedef {object} ApiSource
 * @property {string} title The document's name, as its switch in the reference shows it ("REST API", "Events").
 * @property {string} url Where the page fetches it: an OpenAPI or AsyncAPI document, JSON or YAML.
 * @property {string} [slug] Its id in the reference's URL; defaults to the title, lower case.
 */

/**
 * @typedef {object} ApiOptions
 * @property {ApiSource[]} sources The documents, the first one opened by default.
 * @property {string} [label] The header tab's label; defaults to "API Reference".
 * @property {string} [path] The page's path under the site's base; defaults to "api".
 */

/**
 * @typedef {object} PulzarDocsOptions
 * @property {string} [project] An open-source project's id, as in projects.mjs (also its GitHub repository name): the site gets the project switcher, the GitHub link and the repository's license and security links. Leave out for a site that is not one of them, such as the Pulzr app's docs.
 * @property {string} [name] What the header shows beside the Pulzr wordmark; defaults to the project's id, else "Docs".
 * @property {string} [repo] The repository URL; defaults to https://github.com/pulzar-net/<project>.
 * @property {{ label: string, href: string }} [back] A link at the header's end, such as back to the app the docs describe; defaults to the project's GitHub repository.
 * @property {import('starlight-sidebar-topics').StarlightSidebarTopicsUserConfig} [tabs] The header's tabs, each with its own sidebar (starlight-sidebar-topics topics). Replaces Starlight's `sidebar`.
 * @property {ApiOptions} [api] An API reference page, as the header's last tab.
 * @property {boolean} [externalScripts] Move every inline script into a file of its own after the build, for a site served under a Content-Security-Policy of `script-src 'self'` (the Pulzr app's docs); defaults to false.
 * @property {boolean} [validateLinks] Fail the build on broken internal links; defaults to true.
 * @property {string[]} [linkExclude] Link patterns the validator skips (for pages generated outside Starlight, such as API docs).
 * @property {Record<string, unknown>} [linkValidator] More starlight-links-validator options, such as `errorOnRelativeLinks: false` for a page that embeds a README with repository-relative links.
 */

/** @param {PulzarDocsOptions} options */
export default function pulzarDocs(options = {}) {
	const { project, back } = options;
	const repo = options.repo ?? (project ? `https://github.com/pulzar-net/${project}` : undefined);
	const api = options.api
		? {
				label: options.api.label ?? 'API Reference',
				path: (options.api.path ?? 'api').replace(/^\/|\/$/g, ''),
				sources: options.api.sources.map((source) => ({
					...source,
					slug: source.slug ?? source.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
				})),
			}
		: undefined;
	if (api && !api.sources.length) throw new Error('@pulzr/docs-theme: `api.sources` needs at least one document');

	const site = {
		project: project ?? null,
		name: options.name ?? project ?? 'Docs',
		repo: repo ?? null,
		back: back ?? (repo ? { label: 'GitHub', href: repo, github: true } : null),
		home,
		self: projects.find((p) => p.id === project) ?? null,
		projects: project ? projects.filter((p) => p.site) : [],
		api: api ?? null,
	};
	const icon = readFileSync(here('./assets/icon.svg'), 'utf8');

	return {
		name: '@pulzr/docs-theme',
		hooks: {
			'config:setup'({ config, updateConfig, addIntegration }) {
				updateConfig({
					customCss: [
						'@pulzr/ui/tokens.css',
						'@fontsource-variable/inter/index.css',
						'@fontsource/outfit/500.css',
						'@fontsource/outfit/600.css',
						here('./styles/theme.css'),
						...(config.customCss ?? []),
					],
					components: {
						Header: here('./components/overrides/Header.astro'),
						Sidebar: here('./components/overrides/Sidebar.astro'),
						PageTitle: here('./components/overrides/PageTitle.astro'),
						Footer: here('./components/overrides/Footer.astro'),
						ThemeProvider: here('./components/overrides/ThemeProvider.astro'),
						ThemeSelect: here('./components/overrides/ThemeSelect.astro'),
						MobileMenuFooter: here('./components/overrides/MobileMenuFooter.astro'),
						...config.components,
					},
					head: [
						...(config.head ?? []),
						{
							tag: 'link',
							attrs: {
								rel: 'icon',
								type: 'image/svg+xml',
								href: `data:image/svg+xml,${encodeURIComponent(icon)}`,
							},
						},
						{ tag: 'meta', attrs: { name: 'theme-color', content: '#13171e', media: '(prefers-color-scheme: dark)' } },
						{ tag: 'meta', attrs: { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' } },
					],
					// Code as the Pulzr app draws it: the system's mono, a framed
					// block on the second surface, a copy button, no window chrome.
					expressiveCode:
						config.expressiveCode === false
							? false
							: {
									...(typeof config.expressiveCode === 'object' ? config.expressiveCode : {}),
									themes: ['github-dark', 'github-light'],
									useStarlightDarkModeSwitch: true,
									useStarlightUiThemeColors: false,
									defaultProps: {
										frame: 'code',
										...(typeof config.expressiveCode === 'object' ? config.expressiveCode.defaultProps : {}),
									},
									styleOverrides: {
										borderRadius: 'var(--radius-md)',
										borderColor: 'var(--border-primary)',
										codeBackground: 'var(--bg-secondary)',
										codeFontFamily: 'var(--sl-font-mono)',
										codeFontSize: '0.78125rem',
										codeLineHeight: '1.55',
										codePaddingBlock: '0.75rem',
										codePaddingInline: '0.875rem',
										uiFontFamily: 'var(--sl-font)',
										uiFontSize: '0.75rem',
										frames: {
											frameBoxShadowCssValue: 'none',
											editorBackground: 'var(--bg-secondary)',
											terminalBackground: 'var(--bg-secondary)',
											editorTabBarBackground: 'var(--bg-tertiary)',
											editorActiveTabBackground: 'var(--bg-secondary)',
											editorActiveTabIndicatorTopColor: 'var(--accent)',
											editorTabBarBorderBottomColor: 'var(--border-primary)',
											terminalTitlebarBackground: 'var(--bg-tertiary)',
											terminalTitlebarBorderBottomColor: 'var(--border-primary)',
											inlineButtonForeground: 'var(--text-secondary)',
											inlineButtonBorder: 'var(--border-primary)',
											tooltipSuccessBackground: 'var(--accent)',
										},
										...(typeof config.expressiveCode === 'object' ? config.expressiveCode.styleOverrides : {}),
									},
									shiki: {
										...(typeof config.expressiveCode === 'object' ? config.expressiveCode.shiki : {}),
										// Rust blocks that rustdoc compiles carry attributes
										// (rust,no_run): highlight them as Rust.
										langAlias: {
											'rust,no_run': 'rust',
											'rust,ignore': 'rust',
											'rust,should_panic': 'rust',
											'rust,compile_fail': 'rust',
											...(typeof config.expressiveCode === 'object' ? config.expressiveCode.shiki?.langAlias : {}),
										},
									},
								},
					// "Quickstart · Pulzr Docs", as the app's tabs are titled.
					titleDelimiter: '·',
					// No footer: no edit link, no last-updated line, no credits.
					editLink: {},
					lastUpdated: false,
					credits: false,
				});
				// The site's base path, for the moved scripts' URLs.
				let base = '/';
				addIntegration({
					name: '@pulzr/docs-theme/site',
					hooks: {
						'astro:config:setup'({ config: astroConfig, updateConfig: updateAstroConfig, injectRoute, logger }) {
							base = astroConfig.base;
							// Trademarks and attributions, linked from every sidebar.
							injectRoute({ pattern: '/attributions', entrypoint: here('./pages/attributions.astro') });
							if (api) injectRoute({ pattern: `/${api.path}`, entrypoint: here('./pages/api.astro') });
							// Status words in Markdown tables become badges, as Starlight
							// adds its own transforms: on the Sätteri processor.
							const processor = astroConfig.markdown.processor;
							if (isSatteriProcessor(processor)) processor.options.hastPlugins.push(statusBadgesPlugin());
							else logger.warn('Status badges in Markdown tables need the default (Sätteri) Markdown processor.');
							updateAstroConfig({
								vite: {
									plugins: [
										{
											name: 'pulzar-docs-site',
											resolveId: (id) => (id === 'virtual:pulzar-docs/site' ? '\0virtual:pulzar-docs/site' : undefined),
											load: (id) =>
												id === '\0virtual:pulzar-docs/site'
													? `export default ${JSON.stringify(site)};`
													: undefined,
										},
									],
								},
							});
						},
						async 'astro:build:done'({ dir, logger }) {
							if (!options.externalScripts) return;
							const moved = await externalizeScripts(dir, base);
							logger.info(`${moved} inline scripts moved into files, for script-src 'self'`);
						},
					},
				});
			},
		},
	};
}

/**
 * The plugins a Pulzr site uses: the theme, the header's tabs (when it has
 * them) and, unless turned off, the internal link validator. Spread into
 * Starlight's `plugins`.
 * @param {PulzarDocsOptions} options
 */
export function pulzarPlugins(options = {}) {
	const plugins = [pulzarDocs(options)];
	// The attributions page is in no tab: it has no sidebar.
	if (options.tabs) plugins.push(starlightSidebarTopics(options.tabs, { exclude: ['/attributions'] }));
	if (options.validateLinks !== false) {
		// The API reference page is not a content page: the validator does not
		// know it, so links to it (with or without .html) are left alone.
		const api = options.api ? (options.api.path ?? 'api').replace(/^\/|\/$/g, '') : null;
		const base = api ? [`/**/${api}`, `/**/${api}.html`, `/**/${api}#*`, `/**/${api}.html#*`] : [];
		plugins.push(
			starlightLinksValidator({
				exclude: [...base, ...(options.linkExclude ?? [])],
				errorOnLocalLinks: false,
				...options.linkValidator,
			}),
		);
	}
	return plugins;
}

export { projects, areas, home as site };
export { marks } from './marks.mjs';
