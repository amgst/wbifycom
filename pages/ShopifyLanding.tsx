import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    ArrowRight, ArrowUpRight, Check, ChevronDown, Gauge, LayoutTemplate, PackageOpen, Puzzle, RefreshCw, Rocket,
} from 'lucide-react';
import SEO from '../components/SEO';
import { formatPackagePrice, shopifyPackages } from '../data/shopifyPackages';

// Shopify service page. Shares the homepage's look (cream, deep green, serif
// headings). Store screenshots are resized copies of the ones in
// /public/web-portfolio, so the page doesn't load the multi-megabyte originals.

const stores = [
    { name: 'Doomlings', type: 'Tabletop card game', url: 'https://www.doomlings.com/', image: '/images/shopify/doomlings.webp' },
    { name: 'CultureFly', type: 'Pop culture collectibles', url: 'https://culturefly.com/', image: '/images/shopify/culturefly.webp' },
    { name: 'Pusheen Box', type: 'Subscription box', url: 'https://pusheenbox.com/', image: '/images/shopify/pusheen-box.webp' },
    { name: 'Rehal’s Divine', type: 'Indian restaurant', url: 'https://rehalsdivine.com.au/', image: '/images/shopify/rehals-divine.webp' },
];

const services = [
    { icon: Rocket, title: 'New store setup', text: 'Theme, products, payments, shipping and the apps you need. We set up dropshipping stores too, including supplier connections.' },
    { icon: LayoutTemplate, title: 'Custom themes and redesigns', text: 'A store designed around your brand, with sections your team can edit without code.' },
    { icon: PackageOpen, title: 'Moving to Shopify', text: 'Products, customers and content moved over from WooCommerce, Wix, Squarespace or another platform.' },
    { icon: Puzzle, title: 'Custom apps and features', text: 'Private apps, theme app extensions, Liquid changes and links to the tools you already use.' },
    { icon: Gauge, title: 'Speed, mobile and SEO', text: 'Faster pages, clearer product pages on a phone, and a store search engines can read.' },
    { icon: RefreshCw, title: 'Ongoing care', text: 'Small changes, updates and speed checks after launch, so the store keeps improving.' },
];

const steps = [
    { title: 'Tell us about the store', text: 'Fill in one short form: what you sell, your budget and when you want to launch.' },
    { title: 'Agree the scope and price', text: 'You see what is included, the timeline and the price before any work starts.' },
    { title: 'Watch it being built', text: 'We work on a preview you can click through at any time.' },
    { title: 'Go live', text: 'We launch together and hand you a store you can edit yourself.' },
];

const faqs = [
    { q: 'Which package should I choose?', a: 'Basic suits a small new store with up to 10 products. Pro adds marketing setup, speed work and a logo. Ultimate is for stores that need custom code or automation. If you are not sure, describe the store and we will suggest one.' },
    { q: 'I already have a Shopify store. Can you improve it?', a: 'Yes. We can improve the theme you have, or build a new one if it is holding you back. Ask for a custom quote and include your store’s address.' },
    { q: 'Will I be able to edit the store myself?', a: 'Yes. Headings, images, products and whole sections can be changed in the Shopify theme editor without code.' },
    { q: 'Does the price include Shopify’s own fees?', a: 'No. You pay Shopify directly for your monthly plan, and any paid apps you choose are billed separately.' },
    { q: 'What if I need something that isn’t in a package?', a: 'Tell us what you need and we will price it as a custom project. Migrations and custom apps are always quoted this way.' },
];

const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'Service',
            name: 'Shopify store design and development',
            serviceType: 'Shopify Store Development',
            provider: { '@type': 'Organization', name: 'Wbify', url: 'https://www.wbify.com' },
            areaServed: 'Worldwide',
            description: 'Shopify store setup, custom themes, migrations and custom apps.',
            offers: shopifyPackages.map((p) => ({
                '@type': 'Offer', name: p.name, price: p.price, priceCurrency: 'USD', description: p.summary,
            })),
        },
        {
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({
                '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
        },
    ],
};

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];

const ShopifyLanding: React.FC = () => {
    const { search, hash } = useLocation();
    const [campaign, setCampaign] = useState<Record<string, string>>({});

    // Read after mount: the prerendered HTML has no query string, so using it
    // in the first render would not match.
    useEffect(() => {
        const params = new URLSearchParams(search);
        const found: Record<string, string> = {};
        UTM_KEYS.forEach((key) => {
            const value = params.get(key);
            if (value) found[key] = value.slice(0, 100);
        });
        setCampaign(found);
    }, [search]);

    // Links from other pages to /shopify#pricing: the router doesn't scroll to
    // anchors, and ScrollToTop has just moved the page to the top.
    useEffect(() => {
        if (hash === '#pricing') document.getElementById('pricing')?.scrollIntoView();
    }, [hash]);

    const inquiryLink = (packageId?: string) =>
        `/inquiry?${new URLSearchParams({ type: 'shopify', ...(packageId ? { package: packageId } : {}), ...campaign })}`;

    return (
        <div className="flex min-h-screen flex-col bg-[#fbfaf7] text-stone-900">
            <SEO
                title="Shopify Store Design & Development from $299 | wbify"
                description="Shopify stores, custom themes, migrations and custom apps. See stores we have worked on, compare packages from $299 and get a custom quote."
                canonical="/shopify"
                structuredData={structuredData}
            />

            {/* Hero */}
            <section className="overflow-hidden">
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-8 lg:pb-28 lg:pt-20">
                    <div>
                        <h1 className="font-serif text-[2.75rem] leading-[1.05] tracking-tight text-[#0b3d2e] sm:text-6xl">
                            A Shopify store that looks like your brand and sells.
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-600 sm:text-xl">
                            We set up new stores, redesign existing ones and build the custom features Shopify doesn’t come with. Packages start at $299.
                        </p>
                        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                            <Link to={inquiryLink()} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#008060] px-8 py-4 font-semibold text-white transition-colors hover:bg-[#006e52]">
                                Get a quote <ArrowRight size={18} />
                            </Link>
                            <a href="#pricing" className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white px-8 py-4 font-semibold text-[#0b3d2e] transition-colors hover:border-[#0b3d2e]">
                                See packages
                            </a>
                        </div>
                    </div>

                    <div className="relative pb-10 pl-6 sm:pb-14 sm:pl-14">
                        <img
                            src={stores[0].image} alt="Doomlings Shopify store homepage" width={1200} height={750} fetchPriority="high"
                            className="w-full rounded-2xl border border-stone-200 shadow-xl shadow-[#0b3d2e]/15"
                        />
                        <img
                            src={stores[2].image} alt="Pusheen Box Shopify store homepage" width={1200} height={750}
                            className="absolute bottom-0 left-0 w-1/2 rounded-xl border-4 border-[#fbfaf7] shadow-xl shadow-[#0b3d2e]/20"
                        />
                    </div>
                </div>
            </section>

            {/* Work */}
            <section className="border-y border-stone-200 bg-white py-20 lg:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
                        <h2 className="max-w-2xl font-serif text-4xl leading-tight text-[#0b3d2e] sm:text-5xl">Shopify stores we’ve worked on</h2>
                        <Link to="/portfolio?category=Shopify" className="inline-flex items-center gap-2 font-semibold text-[#008060] hover:text-[#0b3d2e]">
                            See the portfolio <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
                        {stores.map((s) => (
                            <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="group block">
                                <div className="overflow-hidden rounded-2xl border border-stone-200">
                                    <img src={s.image} alt={`${s.name} store homepage`} width={1200} height={750} loading="lazy" className="w-full transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transform-none" />
                                </div>
                                <div className="mt-4 flex items-start justify-between gap-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-[#0b3d2e]">{s.name}</h3>
                                        <p className="text-stone-600">{s.type}</p>
                                    </div>
                                    <span className="inline-flex items-center gap-1 pt-0.5 text-sm font-semibold text-[#008060]">Visit store <ArrowUpRight size={16} /></span>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* Services */}
            <section className="py-20 lg:py-24">
                <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-8">
                    <div>
                        <h2 className="font-serif text-4xl leading-tight text-[#0b3d2e] sm:text-5xl">What we can do for your store</h2>
                        <p className="mt-5 text-lg text-stone-600">Start with one of these, or combine a few in a single quote.</p>
                    </div>
                    <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
                        {services.map(({ icon: Icon, title, text }) => (
                            <div key={title}>
                                <dt className="flex items-center gap-3 text-lg font-bold text-[#0b3d2e]"><Icon size={22} className="flex-shrink-0 text-[#008060]" aria-hidden /> {title}</dt>
                                <dd className="mt-2 leading-relaxed text-stone-600">{text}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* Case study */}
            <section className="bg-[#0b3d2e] py-20 text-white lg:py-24">
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:gap-16 lg:px-8">
                    <div>
                        <h2 className="font-serif text-4xl leading-tight sm:text-5xl">When no app did the job, we built one for Doomlings.</h2>
                        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">
                            One custom Shopify app now runs their product reviews, photo and video reviews, AI review summaries and loyalty program. It replaced Yotpo.
                        </p>
                        <Link to="/case-studies/reviews-rewards" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 font-semibold text-[#0b3d2e] transition-colors hover:bg-[#e7f5ef]">
                            Read the case study <ArrowRight size={18} />
                        </Link>
                    </div>
                    <ul className="divide-y divide-white/15 border-y border-white/15 text-lg">
                        {['Every member and point balance moved over', 'Every review kept, with its photos and videos', 'Points can be used in the cart and at checkout', 'Live in production today'].map((t) => (
                            <li key={t} className="flex items-start gap-3 py-4"><Check size={20} className="mt-1 flex-shrink-0 text-[#95bf47]" aria-hidden /> {t}</li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="scroll-mt-20 bg-white py-20 lg:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-12 max-w-2xl">
                        <h2 className="font-serif text-4xl leading-tight text-[#0b3d2e] sm:text-5xl">New store packages</h2>
                        <p className="mt-5 text-lg text-stone-600">Prices in US dollars. Choose one and it’s added to your inquiry. You don’t pay anything to ask.</p>
                    </div>
                    <div className="grid gap-6 lg:grid-cols-3">
                        {shopifyPackages.map((p) => (
                            <div key={p.id} className={`flex flex-col rounded-3xl p-8 ${p.popular ? 'bg-[#e7f5ef] ring-2 ring-[#008060]' : 'border border-stone-200 bg-[#fbfaf7]'}`}>
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="text-xl font-bold text-[#0b3d2e]">{p.name}</h3>
                                    {p.popular && <span className="rounded-full bg-[#008060] px-3 py-1 text-xs font-semibold text-white">Popular</span>}
                                </div>
                                <div className="mt-4 font-serif text-5xl text-[#0b3d2e]">{formatPackagePrice(p.price)}</div>
                                <p className="mt-4 text-stone-600">{p.summary}</p>
                                <ul className="mb-8 mt-6 flex-1 space-y-3 text-stone-700">
                                    {p.includesPlan && <li className="font-semibold text-[#0b3d2e]">Everything in {p.includesPlan}, and:</li>}
                                    {p.features.map((f) => (
                                        <li key={f} className="flex items-start gap-3"><Check size={18} className="mt-1 flex-shrink-0 text-[#008060]" aria-hidden /> {f}</li>
                                    ))}
                                </ul>
                                <Link to={inquiryLink(p.id)} className={`inline-flex items-center justify-center rounded-full px-6 py-3.5 font-semibold transition-colors ${p.popular ? 'bg-[#008060] text-white hover:bg-[#006e52]' : 'border border-[#0b3d2e] text-[#0b3d2e] hover:bg-[#0b3d2e] hover:text-white'}`}>
                                    Choose {p.name}
                                </Link>
                            </div>
                        ))}
                    </div>
                    <p className="mt-8 text-lg text-stone-600">
                        Redesigning, moving to Shopify or need a custom app? <Link to={inquiryLink()} className="font-semibold text-[#008060] underline underline-offset-4 hover:text-[#0b3d2e]">Get a custom quote</Link>
                    </p>
                </div>
            </section>

            {/* Process */}
            <section className="border-y border-stone-200 py-20 lg:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <h2 className="mb-12 font-serif text-4xl leading-tight text-[#0b3d2e] sm:text-5xl">How it works</h2>
                    <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                        {steps.map((s, i) => (
                            <li key={s.title} className="border-t-2 border-[#008060] pt-5">
                                <h3 className="text-lg font-bold text-[#0b3d2e]">{i + 1}. {s.title}</h3>
                                <p className="mt-2 leading-relaxed text-stone-600">{s.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* FAQ */}
            <section className="bg-white py-20 lg:py-24">
                <div className="mx-auto max-w-3xl px-4 sm:px-6">
                    <h2 className="mb-8 font-serif text-4xl leading-tight text-[#0b3d2e] sm:text-5xl">Before you ask for a quote</h2>
                    <div className="divide-y divide-stone-200 border-y border-stone-200">
                        {faqs.map((f, i) => (
                            <details key={f.q} open={i === 0} className="group">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold text-[#0b3d2e] [&::-webkit-details-marker]:hidden">
                                    {f.q}
                                    <ChevronDown size={20} className="flex-shrink-0 text-stone-500 transition-transform group-open:rotate-180" aria-hidden />
                                </summary>
                                <p className="pb-6 leading-relaxed text-stone-600">{f.a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final call to action */}
            <section className="bg-[#008060] px-4 py-20 text-center text-white sm:px-6">
                <h2 className="mx-auto max-w-3xl font-serif text-4xl leading-tight sm:text-5xl">Tell us what you want to sell.</h2>
                <p className="mx-auto mt-5 max-w-xl text-lg text-white/90">We’ll reply with the scope, the timeline and a price.</p>
                <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link to={inquiryLink()} className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-9 py-4 font-semibold text-[#0b3d2e] transition-colors hover:bg-[#e7f5ef]">
                        Get a quote <ArrowRight size={18} />
                    </Link>
                    <Link to="/contact" className="inline-flex items-center justify-center rounded-full border border-white/60 px-9 py-4 font-semibold text-white transition-colors hover:bg-white/10">
                        Ask a question
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default ShopifyLanding;
