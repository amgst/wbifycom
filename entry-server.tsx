// Build-time render entry, used only by scripts/prerender.js (never shipped
// to browsers). Renders one route to HTML and collects its <head> tags.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AppRoutes } from './App';
import { SettingsProvider } from './components/SettingsProvider';
import { getBlogPosts } from './lib/blogService';
import { getServiceCategories } from './lib/servicesService';
import { getPortfolios } from './lib/portfolioService';
import { getProducts } from './lib/productsService';
import { getReadySites } from './lib/readySitesService';
import { getTools } from './lib/toolsService';
import { getSavedSubwebs } from './lib/subwebsService';

export interface RenderResult {
    html: string;
    head: string;
    title: string;
    description: string;
    noindex: boolean;
}

export function render(url: string, data: Record<string, unknown>): RenderResult {
    (globalThis as unknown as { __WBIFY_DATA__?: Record<string, unknown> }).__WBIFY_DATA__ = data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const helmetContext: { helmet?: any } = {};
    const html = renderToString(
        <React.StrictMode>
            <HelmetProvider context={helmetContext}>
                <SettingsProvider>
                    <StaticRouter location={url}>
                        <AppRoutes />
                    </StaticRouter>
                </SettingsProvider>
            </HelmetProvider>
        </React.StrictMode>
    );
    const helmet = helmetContext.helmet;
    const head = helmet
        ? [helmet.title, helmet.meta, helmet.link, helmet.script].map((part: { toString(): string }) => part.toString()).join('\n')
        : '';
    const titleMatch = head.match(/<title[^>]*>([\s\S]*?)<\/title>/);
    const descMatch = head.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/);
    return {
        html,
        head,
        title: titleMatch ? titleMatch[1] : '',
        description: descMatch ? descMatch[1] : '',
        noindex: /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(head),
    };
}

// Firestore reads the prerender needs. Each one is optional: a failed read
// just means that page is prerendered without its list.
export const loaders = {
    blogPosts: () => getBlogPosts(true),
    services: () => getServiceCategories(),
    portfolios: () => getPortfolios(),
    products: () => getProducts(),
    readySites: () => getReadySites(),
    tools: () => getTools(),
    subwebs: () => getSavedSubwebs(),
};
