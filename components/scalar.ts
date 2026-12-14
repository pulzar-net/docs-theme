/**
 * Scalar's API reference, in the Pulzr look: one place that mounts it, for the
 * full API reference page (pages/api.astro) and for a reference inside a
 * page (ApiReference.astro, AsyncApiReference.astro). Every color is a
 * @pulzr/ui token, so it follows the browser's light or dark preference as
 * the rest of the page does.
 */
import { createApiReference } from '@scalar/api-reference';
import '@scalar/api-reference/style.css';

export interface Source {
	title: string;
	url: string;
	slug: string;
}

const CSS = `
.scalar-app, .light-mode, .dark-mode {
  --scalar-custom-header-height: var(--sl-nav-height);
  /* The full width of the page: no centered column with wide margins on a
     large screen. */
  --scalar-content-max-width: none;
  --scalar-font: var(--sl-font);
  --scalar-font-code: var(--sl-font-mono);

  --scalar-background-1: var(--bg-primary);
  --scalar-background-2: var(--bg-secondary);
  --scalar-background-3: var(--bg-tertiary);
  --scalar-background-accent: var(--accent-subtle);
  --scalar-border-color: var(--border-primary);
  --scalar-color-1: var(--text-primary);
  --scalar-color-2: var(--text-secondary);
  /* Scalar sets descriptions and labels in its third color; the tokens'
     tertiary is for placeholders and falls under 4.5:1 as body text. */
  --scalar-color-3: var(--text-secondary);
  --scalar-color-accent: var(--accent);
  --scalar-link-color: var(--accent-hover);
  --scalar-link-color-hover: var(--accent);
  --scalar-focus-color: var(--border-focus);

  --scalar-color-green: var(--status-success);
  --scalar-color-blue: var(--status-info);
  --scalar-color-orange: var(--status-warning);
  --scalar-color-yellow: var(--status-warning);
  --scalar-color-red: var(--status-error);
  --scalar-color-danger: var(--status-error);
  /* Scalar's own purple marks a method or an AsyncAPI action; Pulzr has one
     accent, so it is that. */
  --scalar-color-purple: var(--accent);

  --scalar-button-1: var(--accent);
  --scalar-button-1-hover: var(--accent-hover);
  --scalar-button-1-color: var(--text-inverse);

  --scalar-radius: var(--radius-sm);
  --scalar-radius-lg: var(--radius-md);
  --scalar-radius-xl: var(--radius-lg);
  --scalar-shadow-1: var(--card-shadow);
  --scalar-shadow-2: var(--card-shadow-hover);

  --scalar-sidebar-background-1: var(--bg-primary);
  --scalar-sidebar-border-color: var(--border-primary);
  --scalar-sidebar-color-1: var(--text-primary);
  --scalar-sidebar-color-2: var(--text-secondary);
  --scalar-sidebar-color-active: var(--text-primary);
  --scalar-sidebar-item-hover-background: var(--bg-secondary);
  --scalar-sidebar-item-hover-color: var(--text-primary);
  --scalar-sidebar-item-active-background: var(--accent-subtle);
  --scalar-sidebar-search-background: var(--bg-secondary);
  --scalar-sidebar-search-border-color: var(--border-primary);
  --scalar-sidebar-search-color: var(--text-tertiary);
}
.t-doc__sidebar a[href*="scalar.com"] { display: none; }
`;

/** Inside a page: no sidebar, client or toolbar, and the page keeps its URL. */
const INLINE_CSS = `
/* Scalar has no option for its Copy as Markdown buttons; this is their class
   list in the pinned version. The page's own button copies the page. */
.pz-api-inline button.scalar-button.h-6.shrink-0.px-2 { display: none; }
`;

/**
 * Mount a reference of `sources` in `mount`. `full` is the API reference
 * page: Scalar's sidebar, its client to try a request, the documents'
 * downloads, its own routing in the URL's hash. Inline, it is the reference
 * alone.
 */
export function mountReference(mount: HTMLElement, sources: Source[], full: boolean) {
	const dark = window.matchMedia('(prefers-color-scheme: dark)');
	const title = document.title;
	const configuration = () => ({
		sources: sources.map((source, i) => ({ title: source.title, slug: source.slug, url: source.url, default: i === 0 })),
		layout: 'modern' as const,
		theme: 'none' as const,
		customCss: full ? CSS : CSS + INLINE_CSS,
		withDefaultFonts: false,
		forceDarkModeState: dark.matches ? ('dark' as const) : ('light' as const),
		hideDarkModeToggle: true,
		showDeveloperTools: 'never' as const,
		telemetry: false,
		// Agents read these documents directly (or through the site's own
		// tools), not through Scalar's MCP or its hosted agent chat.
		mcp: { disabled: true },
		agent: { disabled: true },
		...(full
			? { documentDownloadType: 'both' as const }
			: {
					showSidebar: false,
					hideClientButton: true,
					hideTestRequestButton: true,
					showToolbar: 'never' as const,
					hideSearch: true,
					documentDownloadType: 'none' as const,
					// The page keeps its own title and URL.
					setPageTitle: () => title,
					urlRouting: false,
				}),
	});
	const reference = createApiReference(mount, configuration());
	dark.addEventListener('change', () => reference.updateConfiguration(configuration()));
}
