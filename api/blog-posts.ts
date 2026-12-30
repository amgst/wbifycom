// Blog posts written and approved in Wbify's own posting app. This site never names that
// app to visitors: the browser only ever talks to these addresses on www.wbify.com.
//
//   /api/blog-posts               the published posts, without their text (JSON)
//   /api/blog-posts?slug=x        one post with its text (JSON)
//   /blog/x                       the post's page as real HTML, for posts that weren't
//                                 built with the site (rewritten to ?view=page&slug=x)
//   /blog-images/<id>.png         a post's picture (rewritten to ?view=image&id=<id>)
//   /pinterest.xml                the daily pins, as the RSS feed Pinterest reads
//   /pin-images/<id>.png          a pin's picture (rewritten to ?view=pin-image&id=<id>)
//   /sitemap-posts.xml            these posts' addresses (rewritten to ?view=sitemap)
//
// Needs POSTS_SOURCE_URL in the Vercel project (the app's address). Without it, or when
// the app doesn't answer, the blog works as before with only the posts in Firestore.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const SITE = 'https://www.wbify.com';
const SLUG = /^[a-z0-9][a-z0-9-]{0,100}$/;
const ID = /^[a-z0-9-]{1,40}$/;

interface SourcePost {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    tags: string[];
    author: string;
    date: string;
    imageAlt: string;
    version: number;
    words: number;
    content?: string;
}

const source = (): string => (process.env.POSTS_SOURCE_URL || '').trim().replace(/\/+$/, '');

const fetchSource = (path: string) => fetch(`${source()}${path}`, { signal: AbortSignal.timeout(8000) });

// The shape lib/blogService.ts uses. Links stay relative, so previews work too.
const toBlogPost = (post: SourcePost) => ({
    id: `pin-${post.id}`,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content || '',
    words: post.words,
    date: post.date,
    author: post.author,
    tags: post.tags,
    image: `/blog-images/${post.id}.png?v=${post.version}`,
    imageAlt: post.imageAlt,
    published: true,
});
type SitePost = ReturnType<typeof toBlogPost>;

async function loadList(): Promise<SitePost[]> {
    if (!source()) return [];
    const res = await fetchSource('/blog/posts.json');
    if (!res.ok) throw new Error(`posts source answered ${res.status}`);
    return ((await res.json()).posts as SourcePost[]).map(toBlogPost);
}

async function loadPost(slug: string): Promise<SitePost | null> {
    if (!source() || !SLUG.test(slug)) return null;
    const res = await fetchSource(`/blog/posts.json?slug=${encodeURIComponent(slug)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`posts source answered ${res.status}`);
    return toBlogPost((await res.json()).post as SourcePost);
}

const escapeHtml = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const json = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function between(html: string, start: string, end: string, replacement: string): string {
    const a = html.indexOf(start);
    const b = html.indexOf(end);
    return a === -1 || b < a ? html : html.slice(0, a) + replacement + html.slice(b + end.length);
}

// Fills the site's empty page shell with the post, so search engines, link previews and
// Pinterest see it without running JavaScript. The app then takes over in the browser.
function renderPage(shell: string, post: SitePost): string {
    const url = `${SITE}/blog/${post.slug}`;
    const image = `${SITE}${post.image}`;
    const title = post.title.toLowerCase().includes('wbify') ? post.title : `${post.title} | wbify Creative Studio`;
    const meta = (key: 'name' | 'property', name: string, content: string) => `<meta data-rh="true" ${key}="${name}" content="${escapeHtml(content)}" />`;
    const structured = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        image,
        datePublished: post.date,
        dateModified: post.date,
        mainEntityOfPage: url,
        author: { '@type': 'Organization', name: post.author },
        publisher: { '@type': 'Organization', name: 'Wbify', logo: { '@type': 'ImageObject', url: `${SITE}/favicon.png` } },
        keywords: post.tags.join(', '),
    };
    const head = [
        `<title>${escapeHtml(title)}</title>`,
        meta('name', 'description', post.excerpt),
        `<link data-rh="true" rel="canonical" href="${url}" />`,
        meta('name', 'robots', 'index, follow'),
        meta('property', 'og:type', 'article'),
        meta('property', 'og:url', url),
        meta('property', 'og:title', title),
        meta('property', 'og:description', post.excerpt),
        meta('property', 'og:image', image),
        meta('property', 'og:site_name', 'wbify Creative Studio'),
        meta('name', 'twitter:card', 'summary_large_image'),
        meta('name', 'twitter:title', title),
        meta('name', 'twitter:description', post.excerpt),
        meta('name', 'twitter:image', image),
        meta('property', 'article:published_time', post.date),
        `<script data-rh="true" type="application/ld+json">${json(structured)}</script>`,
    ].join('\n  ');
    const body = renderToStaticMarkup(
        React.createElement('article', { style: { maxWidth: 760, margin: '0 auto', padding: '96px 20px' } },
            React.createElement('h1', null, post.title),
            React.createElement('p', null, post.excerpt),
            React.createElement('img', { src: post.image, alt: post.imageAlt, width: 1200, height: 630, style: { width: '100%', height: 'auto' } }),
            React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, post.content))
    );
    let html = between(shell, '<!--seo:start-->', '<!--seo:end-->', head);
    html = between(html, '<!--app:start-->', '<!--app:end-->', body);
    return html.replace('</head>', () => `<script>window.__WBIFY_DATA__=${json({ [`blogPost:${post.slug}`]: post })};</script>\n</head>`);
}

// The shell must come from this same deployment, because it names that build's files.
function ownOrigin(req: any): string {
    const host = String(req.headers?.host || '');
    if (/^localhost:\d+$/.test(host)) return `http://${host}`;
    return /^([a-z0-9-]+\.)*wbify\.com$/.test(host) || /^[a-z0-9-]+\.vercel\.app$/.test(host) ? `https://${host}` : SITE;
}

const FRESH = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600';

async function sendPage(req: any, res: any, slug: string) {
    const [shellRes, post] = await Promise.all([
        fetch(`${ownOrigin(req)}/spa`, { signal: AbortSignal.timeout(8000), headers: req.headers?.cookie ? { cookie: req.headers.cookie } : {} }),
        loadPost(slug).catch((error) => {
            console.error('Could not load the post:', error);
            return null;
        }),
    ]);
    if (!shellRes.ok) throw new Error(`page shell answered ${shellRes.status}`);
    const shell = await shellRes.text();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (!post) {
        // Perhaps a Firestore post newer than the last build; the app looks it up itself.
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).send(shell);
    }
    res.setHeader('Cache-Control', FRESH);
    return res.status(200).send(renderPage(shell, post));
}

async function sendImage(res: any, folder: 'covers' | 'pins', id: string) {
    if (!source() || !ID.test(id)) return res.status(404).send('Not found');
    const image = await fetchSource(`/${folder}/${id}.png`);
    if (!image.ok) return res.status(404).send('Not found');
    res.setHeader('Content-Type', 'image/png');
    // The address changes (?v=) whenever the picture might.
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000');
    return res.status(200).send(Buffer.from(await image.arrayBuffer()));
}

// Pinterest only takes a feed that is on the claimed site, with links to that site. The
// app picks the pins; here their pictures get addresses on this site.
async function sendPins(req: any, res: any) {
    if (!source()) return res.status(404).send('Not found');
    // Passing on who is asking lets the app show when Pinterest last read the feed.
    const feed = await fetch(`${source()}/pinterest/feed.xml?site=1`, {
        signal: AbortSignal.timeout(20000),
        headers: { 'User-Agent': String(req.headers?.['user-agent'] || 'wbify.com') },
    });
    if (!feed.ok) throw new Error(`pins source answered ${feed.status}`);
    const xml = (await feed.text()).replace(/https?:\/\/[^\s"<>]+\/pins\/([a-z0-9-]+\.png)/g, `${SITE}/pin-images/$1`);
    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(200).send(xml);
}

export default async function handler(req: any, res: any) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).json({ message: 'Method not allowed' });
    const param = (name: string) => String([req.query?.[name]].flat()[0] ?? '');
    const view = param('view');
    try {
        if (view === 'page') return await sendPage(req, res, param('slug'));
        if (view === 'image') return await sendImage(res, 'covers', param('id').replace(/\.png$/, ''));
        if (view === 'pin-image') return await sendImage(res, 'pins', param('id').replace(/\.png$/, ''));
        if (view === 'pins') return await sendPins(req, res);
        if (view === 'sitemap') {
            const posts = await loadList();
            res.setHeader('Content-Type', 'application/xml; charset=utf-8');
            res.setHeader('Cache-Control', FRESH);
            return res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${posts.map(p => `  <url>\n    <loc>${SITE}/blog/${p.slug}</loc>\n    <lastmod>${p.date}</lastmod>\n  </url>`).join('\n')}
</urlset>
`);
        }
        const slug = param('slug');
        const body = slug ? await loadPost(slug) : await loadList();
        if (!body) return res.status(404).json({ message: 'Not found' });
        res.setHeader('Cache-Control', FRESH);
        return res.status(200).json(body);
    } catch (error) {
        console.error('Blog posts request failed:', error);
        if (view === 'page') {
            res.setHeader('Cache-Control', 'no-store');
            return res.redirect(302, '/blog');
        }
        return res.status(502).json({ message: 'The posts could not be loaded.' });
    }
}
