// Build-time prerender for search engines and AI crawlers.
//
// The site is a React single-page app. Without this step every URL returned
// the same index.html, so crawlers that don't run JavaScript (most AI
// assistants, and Google's first pass) saw the home page's title and text on
// every page. This script renders each public route to real HTML with its own
// <title>, description, canonical URL and structured data, then writes:
//   dist/<route>.html   one file per page (served at /<route> via cleanUrls)
//   dist/spa.html       plain app shell for pages not built yet (new posts)
//   dist/admin-app.html app shell for /admin, marked noindex
//   dist/404.html       real "not found" page, served with a 404 status
//   dist/sitemap.xml    every prerendered, indexable page
//   dist/llms.txt       a plain-text guide to the site for AI assistants
//
// Run after `vite build` and `vite build --ssr entry-server.tsx --outDir dist-ssr`.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SSR_ENTRY = path.join(ROOT, 'dist-ssr', 'entry-server.js');
const SITE = 'https://www.wbify.com';

// Public pages. Keep in sync with the routes in App.tsx.
const STATIC_ROUTES = [
    '/', '/services', '/shopify', '/web-dev', '/wordpress', '/graphics',
    '/ai-services', '/video-animation', '/pricing', '/portfolio',
    '/case-studies/reviews-rewards', '/shop', '/blog', '/tools', '/subwebs',
    '/websites-for-sale', '/about', '/contact', '/start-project', '/inquiry',
    '/careers', '/privacy-policy', '/terms-and-conditions',
];

// Which Firestore data each page reads on its first render.
const DATA_FOR_ROUTE = {
    '/services': ['services'],
    '/blog': ['blogPosts'],
    '/portfolio': ['portfolios'],
    '/shop': ['products'],
    '/websites-for-sale': ['readySites'],
    '/tools': ['tools'],
    '/subwebs': ['subwebs'],
};

const SAFE_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

const log = (...args) => console.log('[prerender]', ...args);
const warn = (...args) => console.warn('[prerender]', ...args);

function withTimeout(promise, ms, label) {
    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)),
    ]);
}

// Firestore Timestamps and other class instances -> plain JSON values, so the
// data embedded in the page parses back to the same shape in the browser.
function toPlain(value) {
    if (value === null || value === undefined) return value;
    if (Array.isArray(value)) return value.map(toPlain);
    if (typeof value === 'object') {
        if (typeof value.toDate === 'function') {
            try { return value.toDate().toISOString(); } catch { return null; }
        }
        if (value instanceof Date) return value.toISOString();
        const out = {};
        for (const [k, v] of Object.entries(value)) {
            if (typeof v !== 'function') out[k] = toPlain(v);
        }
        return out;
    }
    return value;
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function decodeEntities(text) {
    return String(text)
        .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

function dataScript(data) {
    if (!data || Object.keys(data).length === 0) return '';
    const json = JSON.stringify(data)
        .replace(/</g, '\\u003c')
        .replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028')
        .replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029');
    return `<script>window.__WBIFY_DATA__=${json};</script>`;
}

function replaceBetween(html, start, end, replacement) {
    const a = html.indexOf(start);
    const b = html.indexOf(end);
    if (a === -1 || b === -1 || b < a) throw new Error(`Markers ${start} / ${end} not found in index.html`);
    return html.slice(0, a) + replacement + html.slice(b + end.length);
}

function buildPage(template, { head, appHtml, data, prerendered }) {
    let html = template;
    if (head !== undefined) html = replaceBetween(html, '<!--seo:start-->', '<!--seo:end-->', head);
    if (appHtml !== undefined) html = replaceBetween(html, '<!--app:start-->', '<!--app:end-->', appHtml);
    if (prerendered) html = html.replace('<div id="root">', '<div id="root" data-prerendered="true">');
    html = html.replace('<!--data-->', dataScript(data));
    return html;
}

function outputFile(route) {
    if (route === '/') return path.join(DIST, 'index.html');
    return path.join(DIST, `${route.replace(/^\//, '')}.html`);
}

function writeFile(file, contents) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
}

async function main() {
    const templatePath = path.join(DIST, 'index.html');
    if (!fs.existsSync(templatePath)) throw new Error('dist/index.html is missing; run vite build first.');
    const template = fs.readFileSync(templatePath, 'utf-8');

    // 1. Shells that don't need React rendering. Written first so the
    //    /admin and fallback rewrites in vercel.json always have a target.
    writeFile(path.join(DIST, 'spa.html'), buildPage(template, {}));
    //    The admin links its own manifest so it installs as a separate app.
    const siteManifest = 'href="/manifest.webmanifest"';
    if (!template.includes(siteManifest)) throw new Error('manifest link not found in dist/index.html');
    const adminTemplate = template.replace(siteManifest, 'href="/admin.webmanifest"');
    writeFile(path.join(DIST, 'admin-app.html'), buildPage(adminTemplate, {
        head: '<title>wbify Admin</title>\n  <meta name="robots" content="noindex, nofollow" />',
        appHtml: '',
    }));
    writeFile(path.join(DIST, '404.html'), buildPage(template, {
        head: '<title>404 - Page Not Found | Wbify</title>\n  <meta name="robots" content="noindex, nofollow" />',
        appHtml: '',
    }));

    // 2. Load the server bundle. If this fails the build should fail, so the
    //    live site keeps its last good deploy.
    const { render, loaders } = await import(pathToFileURL(SSR_ENTRY).href);

    // 3. Data from Firestore (each read optional).
    const data = {};
    await Promise.all(Object.entries(loaders).map(async ([key, load]) => {
        try {
            data[key] = toPlain(await withTimeout(load(), 30000, key));
            log(`loaded ${key}: ${Array.isArray(data[key]) ? data[key].length + ' items' : 'ok'}`);
        } catch (error) {
            warn(`could not load ${key}: ${error.message}`);
        }
    }));

    // 4. Build the route list, including one page per blog post, service and product.
    const routes = STATIC_ROUTES.map(route => ({ route, data: {} }));
    for (const [route, keys] of Object.entries(DATA_FOR_ROUTE)) {
        const entry = routes.find(r => r.route === route);
        for (const key of keys) if (data[key]) entry.data[key] = data[key];
    }
    const blogDates = {};
    for (const post of data.blogPosts || []) {
        if (!post.slug || !SAFE_SEGMENT.test(post.slug)) { warn(`skipping blog post with unusual slug: ${post.slug}`); continue; }
        routes.push({ route: `/blog/${post.slug}`, data: { [`blogPost:${post.slug}`]: post } });
        if (post.date && !Number.isNaN(Date.parse(post.date))) blogDates[`/blog/${post.slug}`] = new Date(post.date).toISOString().slice(0, 10);
    }
    for (const category of data.services || []) {
        for (const service of category.services || []) {
            if (!service.id || !SAFE_SEGMENT.test(service.id)) continue;
            routes.push({ route: `/service/${service.id}`, data: { services: data.services } });
        }
    }
    for (const product of data.products || []) {
        if (!product.id || product.status === 'archived' || !SAFE_SEGMENT.test(product.id)) continue;
        routes.push({ route: `/shop/${product.id}`, data: { [`product:${product.id}`]: product } });
    }

    // 5. Render every route.
    const results = [];
    let failures = 0;
    for (const { route, data: routeData } of routes) {
        try {
            const result = render(route, routeData);
            if (!result.title) throw new Error('page rendered without a <title>');
            writeFile(outputFile(route), buildPage(template, {
                head: result.head,
                appHtml: result.html,
                data: routeData,
                prerendered: true,
            }));
            results.push({ route, ...result });
        } catch (error) {
            failures++;
            warn(`render failed for ${route}, serving the plain app shell instead: ${error.stack || error.message}`);
            writeFile(outputFile(route), buildPage(template, {}));
            results.push({ route, title: '', description: '', noindex: false, fallback: true });
        }
    }

    // A real 404 page, rendered by the app's own NotFound route.
    try {
        const notFound = render('/__not-found__', {});
        writeFile(path.join(DIST, '404.html'), buildPage(template, {
            head: notFound.head, appHtml: notFound.html, prerendered: true,
        }));
    } catch (error) {
        warn(`could not render the 404 page, keeping the plain one: ${error.message}`);
    }

    // 6. Sitemap.
    const indexable = results.filter(r => !r.noindex);
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map(r => `  <url>
    <loc>${SITE}${r.route === '/' ? '/' : r.route}</loc>${blogDates[r.route] ? `\n    <lastmod>${blogDates[r.route]}</lastmod>` : ''}
  </url>`).join('\n')}
</urlset>
`;
    writeFile(path.join(DIST, 'sitemap.xml'), sitemap);

    // 7. llms.txt: a short, factual map of the site for AI assistants,
    //    built only from the pages' own titles and descriptions.
    const byRoute = Object.fromEntries(results.map(r => [r.route, r]));
    const line = r => `- [${decodeEntities(r.title || r.route)}](${SITE}${r.route === '/' ? '/' : r.route})${r.description ? `: ${decodeEntities(r.description)}` : ''}`;
    const group = (prefixTest) => indexable.filter(r => prefixTest(r.route)).map(line);
    const home = byRoute['/'];
    const sections = [
        ['Main pages', group(r => STATIC_ROUTES.includes(r))],
        ['Services', group(r => r.startsWith('/service/'))],
        ['Blog posts', group(r => r.startsWith('/blog/'))],
        ['Shop: themes, plugins and apps', group(r => r.startsWith('/shop/'))],
    ].filter(([, lines]) => lines.length);
    const llms = `# wbify Creative Studio

> ${decodeEntities(home && home.description ? home.description : 'Shopify stores, custom websites, WordPress, branding and design services.')}

Website: ${SITE}/
Contact page: ${SITE}/contact
Start a project: ${SITE}/inquiry

${sections.map(([title, lines]) => `## ${title}\n\n${lines.join('\n')}`).join('\n\n')}
`;
    writeFile(path.join(DIST, 'llms.txt'), llms);

    log(`prerendered ${results.length - failures} of ${results.length} pages (${failures} fell back to the app shell); sitemap has ${indexable.length} URLs.`);
    if (failures > 0 && failures === results.length) {
        throw new Error('every page failed to prerender');
    }
}

main()
    .then(() => process.exit(0))
    .catch(error => {
        console.error('[prerender] failed:', error);
        process.exit(1);
    });
