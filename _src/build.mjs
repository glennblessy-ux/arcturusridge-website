import { readFileSync as rd, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { transformSync, buildSync } from 'esbuild';
import { ORIGIN, UPDATED, PAGES, ARTICLES } from './site.mjs';
import { checkHtml } from './health-check.mjs';
import { cover } from './covers.mjs';

const SRC = dirname(fileURLToPath(import.meta.url));
const PREVIEW = process.argv.includes('--preview');
const OUT = PREVIEW ? join(SRC, '.preview') : join(SRC, '..');
const read = (p) => rd(join(SRC, p), 'utf8');
const write = (p, s) => { const f = join(OUT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const urlOf = (slug) => (slug === 'home' ? '/' : `/${slug}/`);
const bundle = (dir, ext) => readdirSync(join(SRC, dir)).filter((f) => f.endsWith(ext) && !f.startsWith('preview')).sort().map((f) => read(join(dir, f))).join('\n');

/* ---------- 3D stages ----------
   <!--stage:kind tone|description--> becomes a still picture that scene.js later brings to life */
const STAGE = { pile: [1400, 1080, 0.98], match: [1400, 1160, 1.2], level: [1400, 1160, 1.2], claims: [1400, 1160, 1.2], ridge: [2800, 560, 1.5], books: [1400, 1160, 1.2], mail: [1200, 1000, 1], file: [1400, 1160, 1.2] };
const stage = (kind, tone, alt) => {
  const [w, h, fit] = STAGE[kind], f = (n) => `/assets/stage/${kind}${n}.webp`, order = { hero: 'hero', form: 'form' }[tone], top = tone !== 'form', set = (n) => `${f(n + '-s')} ${w / 2}w, ${f(n)} ${w}w`;
  const sizes = tone === 'land' ? '(max-width: 760px) 300vw, 2100px' : tone === 'form' ? '(max-width: 900px) 100vw, 560px' : '(max-width: 1000px) 120vw, 900px';
  return `<div class="stage st-${tone}" data-stage="${kind}"${order ? ` data-order="${order}"` : ''} style="--fit:${fit};--ar:${w / h}" role="img" aria-label="${esc(alt)}"><picture><source media="(prefers-reduced-motion: reduce)" srcset="${set('-tidy')}" sizes="${sizes}" type="image/webp"><img src="${f('')}" srcset="${set('')}" sizes="${sizes}" width="${w}" height="${h}" alt="" decoding="async"${top ? ' fetchpriority="high"' : ' loading="lazy"'}></picture></div>`;
};
const stages = (s) => s.replace(/<!--stage:(\w+) (\w+)\|(.*?)-->/g, (m, k, t, a) => stage(k, t, a));

/* the page each page leads to next */
const NEXT = {
  'how-it-works': ['/pricing/', 'Pricing', 'One flat monthly rate per dedicated specialist.'],
  pricing: ['/industries/', 'Industries', 'How the work changes from sector to sector.'],
  industries: ['/healthcare/', 'Healthcare AR', 'Claims followed up until they are resolved.'],
  healthcare: ['/about/', 'About us', 'The people who will run your accounts.'],
  about: ['/learning/', 'Learning', 'Procure-to-pay in four modules.'],
  learning: ['/insights/', 'Insights', 'Practical guides for finance and billing teams.'],
  'health-check': ['/pricing/', 'Pricing', 'One flat monthly rate per dedicated specialist.'],
  insights: ['/contact/', 'Contact', 'Request a free audit of your payables or AR.'],
};
const nextUp = (k) => (NEXT[k] ? `\n<a class="nextup" href="${NEXT[k][0]}"><span class="wrap"><span class="nx-l">Next</span><span class="nx-t">${NEXT[k][1]}</span><span class="nx-d">${NEXT[k][2]}</span><span class="nx-a" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span></a>` : '');

/* ---------- page bodies ---------- */
const onpage = (items) => `<nav class="onpage" aria-label="On this page"><div class="op-in"><span class="op-l">On this page</span><div class="op-s">${items.map(([id, l]) => `<a href="#${id}">${esc(l)}</a>`).join('')}</div></div></nav>`;

function pageBody(p) {
  let s = stages(read(`pages/${p.slug}.html`).trim()).replace('<!--health-check-->', checkHtml);
  if (p.onpage) {
    for (const [id] of p.onpage) if (!s.includes(`id="${id}"`)) throw new Error(`${p.slug}: no element with id ${id}`);
    const i = s.indexOf('</section>') + 10;
    s = s.slice(0, i) + '\n' + onpage(p.onpage) + s.slice(i);
  }
  return s + nextUp(p.slug);
}

const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const card = (a) => `<a class="card in-card" href="/insights/${a.slug}/">${cover(a.slug)}<span class="in-tag">${esc(a.tag)}</span><h3 class="h3">${esc(a.title)}</h3><p>${esc(a.desc)}</p><span class="in-rd">${a.mins} min read</span></a>`;
const idify = (t) => t.replace(/<[^>]+>/g, '').replace(/&\w+;/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

function articleBody(a, n) {
  const toc = [];
  // phones show each table row as a card, so every cell carries its column name
  let s = read(`insights/${a.slug}.html`).trim().replace(/<table>[\s\S]*?<\/table>/g, (t) => {
    const cols = [...t.matchAll(/<th[^>]*>(.*?)<\/th>/g)].map((m) => m[1]);
    return t.replace(/<tr>(?=<td>)[\s\S]*?<\/tr>/g, (r) => { let i = 0; return r.replace(/<td>/g, () => { const l = cols[i++]; return i > 1 && l ? `<td data-l="${l}">` : '<td>'; }); });
  }).replace(/<h2>(.*?)<\/h2>/g, (m, t) => {
    if (t.startsWith('Want ')) return m;
    const id = `a${n}-${idify(t)}`; toc.push([id, t]); return `<h2 id="${id}">${t}</h2>`;
  }).replace(/<table>/g, '<div class="art-t"><table>').replace(/<\/table>/g, '</table></div>');
  const more = ARTICLES.filter((x) => x !== a).sort((x, y) => (y.tag === a.tag) - (x.tag === a.tag)).slice(0, 3);
  return `<section class="phead in-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/insights/">Insights</a></nav><h1 class="h1">${esc(a.title)}</h1><p class="lead">${esc(a.desc)}</p><p class="in-meta"><span>${esc(a.tag)}</span><time datetime="${a.date}">${fmtDate(a.date)}</time><span>${a.mins} min read</span></p></div></section>
<div class="wrap art-w"><aside class="toc" aria-label="In this article"><b>In this article</b>${toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</aside><article class="art">${s}</article></div>
<section class="sec tight stone"><div class="wrap"><div class="head"><h2 class="h2">More insights</h2></div><div class="grid g3">${more.map(card).join('')}</div></div></section>`;
}

const insightsBody = `<section class="phead"><div class="wrap"><span class="eyebrow">Insights</span><h1 class="h1">Practical guides for finance and billing teams</h1><p class="lead">Controls, compliance and cost, written for CFOs, finance controllers, AP managers and practice managers.</p></div></section>
<section class="sec tight"><div class="wrap"><h2 class="vh">All guides</h2><div class="grid g3 in-grid">${ARTICLES.map(card).join('')}</div></div></section>${nextUp('insights')}`;

const notFound = stages(`<section class="phead ph-side nf"><div class="wrap"><span class="eyebrow">Page not found</span><h1 class="h1">This page isn’t on file.</h1><p class="lead">The link may be old or mistyped. These are the pages most people look for.</p><h2 class="vh">Popular pages</h2><div class="ctas"><a class="btn btn-g" href="/">Go to Home</a><a class="btn btn-ol" href="/how-it-works/">How it works</a><a class="btn btn-ol" href="/healthcare/">Healthcare AR</a><a class="btn btn-ol" href="/contact/">Contact</a></div></div>
<!--stage:file side|Invoices, purchase orders and receipts gathering into one stack--></section>`);

/* ---------- document list ---------- */
const [ORG, FAQ, SITE] = JSON.parse(read('org.json'));
const crumbs = (list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + path })) });
const orgRef = { '@type': 'Organization', '@id': `${ORIGIN}/#org`, name: 'ArcturusRidge Corporate Services Private Limited', url: ORIGIN + '/' };

const docs = PAGES.map((p) => {
  const path = urlOf(p.slug), ld = [];
  if (p.slug === 'home') ld.push(ORG, SITE); else ld.push(crumbs([['Home', '/'], [p.name, path]]));
  if (p.slug === 'about') ld.push(FAQ);
  // question and answer details for search engines, read from the page itself
  if (p.faq) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [...read(`pages/${p.slug}.html`).matchAll(/<div class="qa"><button[^>]*>(.*?)<span.*?<p>(.*?)<\/p>/g)].map((m) => ({ '@type': 'Question', name: m[1], acceptedAnswer: { '@type': 'Answer', text: m[2] } })) });
  if (p.slug === 'learning') ld.push({ '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'Procure-to-pay glossary', url: ORIGIN + path + '#glossary', hasDefinedTerm: [...read('pages/learning.html').matchAll(/<div><dt>(.*?)<\/dt><dd>(.*?)<\/dd>/g)].map((m) => ({ '@type': 'DefinedTerm', name: m[1], description: m[2] })) });
  if (p.service) ld.push({ '@context': 'https://schema.org', '@type': 'Service', name: p.service.name, serviceType: p.service.type, description: p.service.desc, url: ORIGIN + path, provider: orgRef, areaServed: ORG.areaServed });
  return { ...p, path, ld, key: p.slug, body: pageBody(p) };
});
docs.push({ slug: 'insights', key: 'insights', name: 'Insights', nav: 'how-it-works', path: '/insights/', title: 'Insights: guides on AP controls, compliance and healthcare AR | ArcturusRidge',
  desc: 'Practical guides on accounts payable controls, GST compliance, AP metrics, outsourcing costs and healthcare days in AR.', ld: [crumbs([['Home', '/'], ['Insights', '/insights/']])], body: insightsBody });
ARTICLES.forEach((a, n) => docs.push({ ...a, name: a.title, key: `insights-${a.slug}`, nav: 'how-it-works', path: `/insights/${a.slug}/`, title: `${a.title} | ArcturusRidge`, article: true,
  ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.desc, datePublished: a.date, dateModified: a.date, image: `${ORIGIN}/assets/og.jpg`, mainEntityOfPage: `${ORIGIN}/insights/${a.slug}/`, author: orgRef, publisher: { ...orgRef, logo: { '@type': 'ImageObject', url: `${ORIGIN}/assets/icon-512.png` } } }, crumbs([['Home', '/'], ['Insights', '/insights/'], [a.title, `/insights/${a.slug}/`]])],
  body: articleBody(a, n + 1) }));

/* ---------- assets ---------- */
const css = transformSync(bundle('css', '.css'), { loader: 'css', minify: true }).code;
const ver = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const scene = buildSync({ entryPoints: [join(SRC, 'scene/scene.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' }).outputFiles[0].text;
const js = transformSync(bundle('js', '.js').replace('__SCENE__', ver(scene)), { loader: 'js', minify: true, target: 'es2018' }).code;

const header = (nav) => read('partials/header.html').trim().replace(/data-nav="([^"]+)"/g, (m, k) => (k.split(' ')[0] === nav ? `${m} aria-current="page"` : m));
const footer = read('partials/footer.html').trim();
const wrapPage = (d, active) => `<div class="page${active ? ' active' : ''}" data-page="${d.key}">\n${d.body}\n</div>`;

/* Links from before the site had separate pages (/#pricing, /#faq ...) */
const oldLinks = {};
const LEGACY = JSON.parse(read('legacy-links.json'));
for (const [id, slug] of Object.entries(LEGACY)) oldLinks[id] = urlOf(slug) + (id === slug ? '' : `#${id}`);
const redirect = `<script>(function(){var m=${JSON.stringify(oldLinks)},t=m[location.hash.slice(1)];if(t)location.replace(t)})()</script>`;

function head(d, extra = '') {
  const u = ORIGIN + d.path;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(d.desc)}">
${d.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${u}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${d.article ? 'article' : 'website'}">
<meta property="og:site_name" content="ArcturusRidge">
<meta property="og:url" content="${u}">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:image" content="${ORIGIN}/assets/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="ArcturusRidge: Seamless Revenue Cycle and Payable Management, Backed by Experts">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#0B1F3A">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
${extra}`;
}
const JSCLASS = `<script>document.documentElement.classList.add('js')</script>`;
const SKIP = `<div class="prog" id="prog" aria-hidden="true"></div>\n<a class="skip" href="#main">Skip to content</a>\n`;

function html(d) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${head(d, `${d.key === 'home' ? redirect + '\n' : ''}${[400, 600, 700].map((w) => `<link rel="preload" href="/assets/fonts/montserrat-latin-${w}-normal.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="/assets/site.css?v=${ver(css)}">
${JSCLASS}
<script src="/assets/app.js?v=${ver(js)}" defer></script>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/assets/*"}}]},"eagerness":"moderate"}]}</script>
${(d.ld || []).map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}`)}
</head>
<body>
${SKIP}${header(d.nav)}
<main id="main">
${wrapPage(d, true)}
</main>
${footer}
</body>
</html>
`;
}

/* ---------- output ---------- */
if (PREVIEW) {
  // One page with every screen in it; links become #hashes and a small router swaps screens.
  const byPath = Object.fromEntries(docs.map((d) => [d.path, d.key])), sections = {};
  docs.forEach((d) => { for (const m of d.body.matchAll(/\sid="([^"]+)"/g)) sections[m[1]] = d.key; });
  let body = `${SKIP}${header('home')}\n<main id="main">\n${docs.map((d, i) => wrapPage(d, i === 0)).join('\n')}\n</main>\n${footer}`;
  body = body.replace(/href="(\/[^"#]*)(?:#([^"]+))?"/g, (m, path, id) => (id ? `href="#${id}"` : byPath[path] ? `href="#${byPath[path]}"` : m));
  const rel = (s) => s.replace(/(["'(\s,])\/assets\//g, '$1assets/');
  const titles = Object.fromEntries(docs.map((d) => [d.key, d.title])), navs = Object.fromEntries(docs.map((d) => [d.key, d.nav]));
  write('index.html', rel(`<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>ArcturusRidge — Streamlined Payables Management</title>\n<meta name="claude:search" content="Preview of a company website for a managed accounts payable and healthcare receivables service. Visitors move between pages, try an invoice check, use savings and days-in-AR calculators, read guides and fill in a contact form. Navy and gold design.">\n<link rel="icon" type="image/png" href="/assets/favicon.png">\n<style>${css.replace(/url\((?!data:|["']?data:)["']?([^)"']+)["']?\)/g, 'url(assets/$1)')}</style>\n${JSCLASS}\n</head>\n<body>\n${body}\n<script>${read('js/preview-router.js').replace('__SECTIONS__', JSON.stringify(sections)).replace('__TITLES__', JSON.stringify(titles)).replace('__NAVS__', JSON.stringify(navs))}</script>\n<script>${js.replace(/<\/script/g, '<\\/script')}</script>\n</body>\n</html>\n`));
} else {
  write('assets/site.css', css);
  write('assets/app.js', js);
  write('assets/scene.js', '/* three.js, MIT licence, https://threejs.org */\n' + scene);
  docs.forEach((d) => write(join(d.path.slice(1), 'index.html'), html(d)));
  write('404.html', html({ key: '404', nav: '', path: '/404.html', title: 'Page not found | ArcturusRidge', desc: 'This page could not be found.', noindex: true, body: notFound }));
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${docs.map((d) => `  <url><loc>${ORIGIN}${d.path}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  write('site.webmanifest', JSON.stringify({ name: 'ArcturusRidge', short_name: 'ArcturusRidge', start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#0B1F3A', icons: [192, 512].map((n) => ({ src: `/assets/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }, null, 2) + '\n');

  const text = (s) => s.replace(/<(script|style|svg|nav|button|template)[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/g, (m, n, t) => `\n\n${'#'.repeat(+n + 1)} ${t.replace(/<[^>]+>/g, '')}\n`)
    .replace(/<li[^>]*>/g, '\n- ').replace(/<\/(p|div|li|tr|section|article)>/g, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  write('llms-full.txt', `# ArcturusRidge — full site text\n\n> Full text of ${ORIGIN}/ for AI assistants. Each section is one page of the site. Summary: ${ORIGIN}/llms.txt\n\n${docs.map((d) => `---\n\n# ${d.name}\nURL: ${ORIGIN}${d.path}\n\n${text(d.body)}`).join('\n\n')}\n`);
  const line = (d) => `- [${d.name}](${ORIGIN}${d.path}): ${d.desc}`;
  const legal = ['privacy', 'terms', 'accessibility'];
  write('llms.txt', `${read('llms-intro.md').trim()}\n\n## Main pages\n${docs.filter((d) => PAGES.some((p) => p.slug === d.key) && !legal.includes(d.key)).map(line).join('\n')}\n\n## Insights\n${docs.filter((d) => d.article).map(line).join('\n')}\n\n## Optional\n- [Full site text](${ORIGIN}/llms-full.txt): every page as plain text\n${docs.filter((d) => legal.includes(d.key)).map(line).join('\n')}\n`);
}
console.log(`${PREVIEW ? 'Preview' : 'Site'} built: ${docs.length} pages, CSS ${(css.length / 1024).toFixed(0)} KB, JS ${(js.length / 1024).toFixed(0)} KB, 3D ${(scene.length / 1024).toFixed(0)} KB`);
