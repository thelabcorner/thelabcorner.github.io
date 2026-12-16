import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const production = 'https://dcxr.thedabcorner.site/';
const legacyProject = 'https://thelabcorner.github.io/decarboxulator/';

test('historical GitHub user page declares the production canonical, without redirect chains', () => {
  assert.ok(html.includes('<link rel="canonical" href="' + production + '">'));
  assert.ok(html.includes('<meta http-equiv="refresh" content="0;url=' + production + '">'));
  assert.ok(html.includes('<meta property="og:url" content="' + production + '">'));
  assert.ok(html.includes('<meta property="og:image" content="' + production + 'og-image.png">'));
  assert.ok(html.includes('<link rel="icon" type="image/svg+xml" href="' + production + 'favicon.svg">'));
  assert.ok(html.includes('<a class="action" href="' + production + '">'));
  assert.ok(!html.includes(legacyProject), 'no links or redirect intermediates may refer to the legacy Decarboxulator path');
  assert.doesNotMatch(html, /<meta[^>]*name="robots"[^>]*noindex/i, 'do not exclude the moving source from canonical consolidation');
  assert.doesNotMatch(html, /content="[1-9][0-9]*;url=/, 'the fallback must remain an instant permanent redirect');
});

test('fallback keeps the existing accessible premium migration page', () => {
  assert.match(html, /Upgrading your experience\./);
  assert.match(html, /Activation Delta/);
  assert.match(html, /M43 17 13 75h61L43 17Z/);
  assert.match(html, /#aaff00/i);
  assert.match(html, /prefers-color-scheme: dark/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /width=device-width, initial-scale=1, viewport-fit=cover/);
  assert.match(html, /By Jackson Cummings/);
  assert.match(html, /https:\/\/thedabcorner\.site\//);
  assert.match(html, /https:\/\/github\.com\/thelabcorner\/decarboxulator/);
  assert.doesNotMatch(html, /bootstrap|5 seconds|click here/i);
});

test('query-preserving JavaScript navigation is direct, replacement-based, and not an open redirect', () => {
  assert.ok(html.includes("new URL('" + production + "')"));
  assert.match(html, /destination\.search = location\.search;/);
  assert.match(html, /location\.replace\(destination\.href\)/);
  assert.doesNotMatch(html, /URLSearchParams\(location\.search\)\.get\(['"](?:url|redirect|next)/);
});

test('legacy origin sitemap excludes migrated URLs and preserves independent projects', () => {
  const robots = readFileSync(new URL('../robots.txt', import.meta.url), 'utf8');
  const sitemap = readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8');
  assert.match(robots, /^User-agent: \*\s*\nAllow: \/\s*$/m);
  assert.match(robots, /^Sitemap: https:\/\/thelabcorner\.github\.io\/sitemap\.xml$/m);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sitemap, /<loc>https:\/\/thelabcorner\.github\.io\/apollonian-gasket\/<\/loc>/);
  assert.doesNotMatch(sitemap, /thelabcorner\.github\.io\/decarboxulator|dcxr\.thedabcorner\.site/);
  assert.doesNotMatch(sitemap, /<loc>https:\/\/thelabcorner\.github\.io\/<\/loc>/);
  assert.doesNotMatch(robots, /Disallow:|Noindex:/i, 'do not accidentally block remaining GitHub Pages projects');
});
