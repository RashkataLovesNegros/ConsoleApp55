/* Builds a single self-contained HTML file from the multi-page site.
 *
 *   node site/tools/build-single-file.mjs [outfile]
 *
 * Every page becomes a <section data-page="…">, the stylesheet, scripts and
 * SVGs are inlined (images as data URIs), and a small router swaps pages on
 * the hash so links like "contact.html?boat=catamaran" keep working. Use it
 * to share the site as one file — hosting still wants the real folder. */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');

const PAGES = [
  ['index', 'index.html'],
  ['training', 'training.html'],
  ['boats', 'boats.html'],
  ['pricing', 'pricing.html'],
  ['camps', 'camps.html'],
  ['locations', 'locations.html'],
  ['contact', 'contact.html'],
  ['admin', 'admin.html']
];

const IMAGES = [
  'victoria.svg', 'wala.svg', 'hero-sailing.svg', 'favicon.svg',
  'boat-dinghy.svg', 'boat-dinghy2.svg', 'boat-catamaran.svg',
  'boat-keelboat.svg', 'boat-yacht.svg', 'boat-racer.svg', 'boat-foil.svg'
];

/* ---------------------------------------------------------------- assets */

const imgMap = {};
for (const name of IMAGES) {
  const svg = read(`assets/img/${name}`).replace(/\s*\n\s*/g, ' ').trim();
  imgMap[`assets/img/${name}`] = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const css = read('assets/css/styles.css');
const js = ['assets/js/data.js', 'assets/js/store.js', 'assets/js/main.js', 'assets/js/admin.js']
  .map(read).join('\n\n');

/* ----------------------------------------------------------------- pages */

const body = (html) => html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)[1];
const strip = (html, re) => html.replace(re, '');

const chromeOf = (html) => {
  // The header and footer are identical on every page — keep one copy.
  const topbar = html.match(/<div class="topbar">[\s\S]*?<\/div>\s*<\/div>/);
  const header = html.match(/<header class="site-header">[\s\S]*?<\/header>/);
  const footer = html.match(/<footer class="site-footer">[\s\S]*?<\/footer>/);
  return { topbar: topbar?.[0] || '', header: header?.[0] || '', footer: footer?.[0] || '' };
};

let chrome = null;
const sections = [];

for (const [name, file] of PAGES) {
  const html = read(file);
  let inner = body(html);

  if (name === 'admin') {
    // The admin panel brings its own full-height shell and no site chrome.
    inner = strip(inner, /<script[\s\S]*?<\/script>/g);
    sections.push(`<section class="page" data-page="admin" hidden>${inner}</section>`);
    continue;
  }

  if (!chrome) chrome = chromeOf(html);
  inner = strip(inner, /<div class="topbar">[\s\S]*?<\/div>\s*<\/div>/);
  inner = strip(inner, /<header class="site-header">[\s\S]*?<\/header>/);
  inner = strip(inner, /<footer class="site-footer">[\s\S]*?<\/footer>/);
  inner = strip(inner, /<div id="announce"><\/div>/);
  inner = strip(inner, /<script[\s\S]*?<\/script>/g);
  sections.push(`<section class="page" data-page="${name}"${name === 'index' ? '' : ' hidden'}>${inner.trim()}</section>`);
}

/* Point the site's <img src="assets/img/…"> at the inlined copies. */
let markup = ['<div id="announce"></div>', chrome.topbar, chrome.header,
  sections.join('\n\n'), chrome.footer].join('\n\n');
for (const [path, uri] of Object.entries(imgMap)) {
  markup = markup.split(`src="${path}"`).join(`src="${uri}"`);
}

/* ---------------------------------------------------------------- router */

const router = `
/* Hash router for the bundled build: one document, one page visible.
   Links written for the multi-page site ("camps.html", "contact.html?boat=x",
   "index.html#faq") are intercepted and translated. */
(() => {
  const pages = () => Array.from(document.querySelectorAll('.page'));
  const chrome = () => [document.getElementById('announce'), document.querySelector('.topbar'),
                        document.querySelector('.site-header'), document.querySelector('.site-footer')];

  function show(name, anchor) {
    const target = document.querySelector('.page[data-page="' + name + '"]') ? name : 'index';
    pages().forEach((p) => { p.hidden = p.dataset.page !== target; });

    // The admin panel is its own application — hide the marketing chrome.
    chrome().forEach((el) => { if (el) el.hidden = target === 'admin'; });

    document.querySelectorAll('#primary-nav a').forEach((a) => {
      const to = (a.getAttribute('href') || '').split('.html')[0];
      a.toggleAttribute('aria-current', to === target);
      if (to === target) a.setAttribute('aria-current', 'page');
    });

    // Reveal animations only fire while visible, so settle the new page.
    document.querySelectorAll('.page[data-page="' + target + '"] .reveal')
      .forEach((el) => el.classList.add('in'));

    if (target === 'contact') window.VW_applyContactParams?.();

    const el = anchor && document.getElementById(anchor);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0 });
  }

  function route() {
    const raw = location.hash.replace(/^#\\/?/, '');
    const [pathAndQuery, anchor] = raw.split('#');
    const name = pathAndQuery.split('?')[0] || 'index';
    show(name, anchor);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const m = (a.getAttribute('href') || '').match(/^([a-z0-9-]+)\\.html(\\?[^#]*)?(#.*)?$/i);
    if (!m) return;
    e.preventDefault();
    const next = '#/' + m[1] + (m[2] || '') + (m[3] || '');
    if (location.hash === next) route(); else location.hash = next;
  });

  window.addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', route);
})();
`;

/* ------------------------------------------------------------------ file */

const out = `<title>VW Sailing — sailing lessons by Victoria Stanoev &amp; Wala</title>
<meta name="description" content="Learn to sail with Victoria and Wala. €70 a day, €500 for the full training, eight boats, twelve locations and five camps.">
<link rel="icon" href="${imgMap['assets/img/favicon.svg']}" type="image/svg+xml">
<style>
${css}

/* Bundled build: pages are sections of one document. */
.page[hidden] { display: none !important; }
</style>

${markup}

<script>window.VW_IMG = ${JSON.stringify(imgMap)};</script>
<script>
${js}
</script>
<script>
${router}
</script>
`;

const dest = process.argv[2] || resolve(root, 'vw-sailing-single-file.html');
writeFileSync(dest, out);
console.log(`Wrote ${dest} (${(out.length / 1024).toFixed(0)} KB)`);
