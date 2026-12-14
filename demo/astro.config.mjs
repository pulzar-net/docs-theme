// The theme's own demo and test site: every component, the header's tabs and
// the API reference page, in both color schemes. Built in CI, and what the
// screenshots in the README are taken from.
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { pulzarPlugins } from '../index.mjs';

export default defineConfig({
	site: 'https://oss.pulzr.net',
	base: '/docs-theme',
	build: { format: 'file' },
	redirects: { '/guides/index': '/docs-theme/guides.html' },
	integrations: [
		starlight({
			title: 'docs-theme',
			description: 'The shared Starlight theme for Pulzr docs sites.',
			plugins: pulzarPlugins({
				project: 'docs-theme',
				linkExclude: ['/docs-theme/asyncapi-sample.json', '/docs-theme/openapi-sample.json'],
				tabs: [
					{
						label: 'Guides',
						link: '/docs-theme/guides.html',
						items: [{ label: 'Start here', items: ['guides', 'guides/getting-started'] }],
					},
					{
						label: 'Components',
						link: '/docs-theme/components.html',
						items: [{ label: 'Components', items: ['components', 'mqtt-reference'] }],
					},
				],
				api: {
					sources: [
						{ title: 'HTTP API', url: '/docs-theme/openapi-sample.json' },
						{ title: 'MQTT', url: '/docs-theme/asyncapi-sample.json' },
					],
				},
			}),
		}),
	],
});
