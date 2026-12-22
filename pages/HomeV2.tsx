import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Boxes, Check, ChevronDown, Gauge, LayoutTemplate, MoveRight,
  PackageOpen, Puzzle, RefreshCw, Rocket, ShieldCheck, Sparkles, Store, Truck, UserRound,
} from 'lucide-react';
import SEO from '../components/SEO';
import Testimonials from '../components/Testimonials';

// The Shopify-focused homepage. "/" renders it live (preview={false}); the
// owner picked this version on 2026-12-22. /home-v2 renders the same page as
// a noindex preview with amber notes marking details still to come from the
// owner, so it doubles as their to-do list.

/* ---------- helpers ---------- */

const NotesContext = createContext(true);

const Note: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const show = useContext(NotesContext);
  if (!show) return null;
  return (
    <span className={`inline-flex items-start gap-1.5 rounded-lg border border-dashed border-amber-500/70 bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900 ${className}`}>
      <span className="font-bold">Needs your input:</span> {children}
    </span>
  );
};

function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className = '' }) => {
  const { ref, inView } = useInView<HTMLDivElement>(0.12);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`v2-reveal ${inView ? 'v2-reveal-in' : ''} ${className}`}>
      {children}
    </div>
  );
};

/* ---------- hero visual: a store review that ticks itself off ---------- */

const CHECKS = [
  { label: 'Mobile page speed', before: '41', after: '88', icon: Gauge },
  { label: 'Product page layout', before: 'Cluttered', after: 'Clear', icon: LayoutTemplate },
  { label: 'Checkout steps', before: '5', after: '3', icon: Truck },
  { label: 'Apps slowing the store', before: '9', after: '4', icon: Puzzle },
];

const StoreReviewCard: React.FC = () => {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setDone(CHECKS.length); return; }
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setDone(n);
      if (n >= CHECKS.length) clearInterval(id);
    }, 900);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div ref={ref} className="relative">
      <div className="absolute -inset-4 -z-10 rotate-2 rounded-[2rem] bg-[#0b3d2e]" aria-hidden />
      <div className="rounded-[1.6rem] border border-[#0b3d2e]/10 bg-white p-6 shadow-xl shadow-[#0b3d2e]/10 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#008060] text-white"><Store size={20} /></div>
            <div>
              <div className="text-sm font-semibold text-[#0b3d2e]">Store review</div>
              <div className="text-xs text-stone-500">yourbrand.com</div>
            </div>
          </div>
          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500">Example</span>
        </div>

        <ul className="space-y-3">
          {CHECKS.map(({ label, before, after, icon: Icon }, i) => {
            const fixed = i < done;
            return (
              <li key={label} className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors duration-500 ${fixed ? 'border-[#008060]/30 bg-[#e7f5ef]' : 'border-stone-200 bg-stone-50'}`}>
                <Icon size={18} className={fixed ? 'text-[#008060]' : 'text-stone-400'} />
                <span className="flex-1 text-sm font-medium text-stone-800">{label}</span>
                <span className="flex items-center gap-2 text-sm tabular-nums">
                  <span className={fixed ? 'text-stone-400 line-through' : 'text-stone-600'}>{before}</span>
                  {fixed && <><MoveRight size={14} className="text-stone-400" /><span className="font-semibold text-[#008060]">{after}</span></>}
                </span>
                <span className={`flex h-6 w-6 items-center justify-center rounded-full transition-all duration-500 ${fixed ? 'scale-100 bg-[#008060] text-white' : 'scale-75 bg-stone-200 text-transparent'}`}>
                  <Check size={14} strokeWidth={3} />
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-[#0b3d2e] px-4 py-3 text-sm text-white">
          <span>{done >= CHECKS.length ? 'Ready to build' : 'Checking your store…'}</span>
          <span className="font-semibold tabular-nums">{done}/{CHECKS.length}</span>
        </div>
      </div>
    </div>
  );
};

/* ---------- content ---------- */

const situations = [
  { icon: Rocket, when: 'Starting out', title: 'A new Shopify store', text: 'Theme, products, payments, shipping and the apps you actually need, set up and ready to sell.' },
  { icon: LayoutTemplate, when: 'Outgrown your theme', title: 'A custom theme or redesign', text: 'A store built around your brand on Online Store 2.0, with sections your team can edit without code.' },
  { icon: PackageOpen, when: 'Moving to Shopify', title: 'A clean migration', text: 'Products, customers and content moved over from WooCommerce, Wix or another platform.' },
  { icon: Puzzle, when: 'The app store falls short', title: 'A custom Shopify app', text: 'Private apps, theme app extensions and integrations with the tools you already run.' },
  { icon: Gauge, when: 'Traffic but few sales', title: 'Speed and conversion fixes', text: 'Faster pages, clearer product pages and fewer apps getting in the way of checkout.' },
  { icon: RefreshCw, when: 'After launch', title: 'Ongoing care', text: 'Small changes, updates and speed checks every month, so the store keeps improving.' },
];

const apps = [
  { name: 'Sectionova', url: 'https://sectionova.wbify.com', text: 'Ready-made sections for any theme, with control over spacing, colors and animation.', tone: 'bg-[#e7f5ef] text-[#008060]' },
  { name: 'Stagecart', url: 'https://stagecart-live.wbify.com', text: 'Shoppable product videos with add to cart, right on the page.', tone: 'bg-[#efeafd] text-[#5b3fd1]' },
  { name: 'Snap to Shop', url: 'https://snap-to-shop.wbify.com', text: 'Turns a product photo into a full listing: title, description, options, price and SEO.', tone: 'bg-[#fdeee6] text-[#c2410c]' },
  { name: 'PageNest', url: 'https://page-next.wbify.com', text: 'Drag-and-drop landing, about and FAQ pages with live products.', tone: 'bg-[#fde8ea] text-[#d43f4b]' },
  { name: 'SeedShop', url: 'https://seedshop.wbify.com', text: 'Fills a development store with 620+ demo products and photos, free.', tone: 'bg-[#eef6df] text-[#4d7c0f]' },
];

const steps = [
  { title: 'Free store review', text: 'We look at your store and tell you what is costing you sales.', get: 'A short list of fixes' },
  { title: 'Fixed scope', text: 'You get the plan, the timeline and one price before any work starts.', get: 'A written proposal' },
  { title: 'Build in the open', text: 'Work happens on a preview theme you can click through at any time.', get: 'A live preview link' },
  { title: 'Launch and care', text: 'We go live together and stay on to keep the store fast and up to date.', get: 'A store that keeps improving' },
];

const faqs = [
  { q: 'Can you work on my current theme?', a: 'Yes. We can improve the theme you have, or build a new one if it is holding you back. The store review tells you which makes more sense.' },
  { q: 'Will I be able to edit the store myself?', a: 'Yes. We build on Online Store 2.0, so headings, images, products and whole sections can be changed in the Shopify theme editor without code.' },
  { q: 'Do you move stores from other platforms?', a: 'Yes. We move products, customers and content from WooCommerce, Wix, Squarespace and others, and check everything before launch.' },
  { q: 'Who will I talk to?', a: 'The developer who builds your store. No account managers passing messages along.' },
  { q: 'How much does it cost?', a: 'It depends on what the store needs. After the free review you get one fixed price for the agreed scope, with no hourly surprises.' },
];

/* ---------- page ---------- */

const homeStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const HomeV2: React.FC<{ preview?: boolean }> = ({ preview = true }) => {
  const [showNotes, setShowNotes] = useState(preview);
  const [open, setOpen] = useState<number | null>(0);

  return (
    <NotesContext.Provider value={showNotes}>
      <div className="flex min-h-screen flex-col bg-[#fbfaf7] text-stone-900">
        {preview ? (
          <SEO title="Homepage preview 2 | wbify" description="Preview of the wbify homepage with notes on what is still to come. Not indexed." noindex />
        ) : (
          <SEO
            title="Shopify Developer for Growing Brands | wbify"
            description="wbify designs custom Shopify themes, builds and migrates Shopify stores, and writes custom Shopify apps. Get a free store review and one fixed price."
            canonical="/"
            structuredData={homeStructuredData}
          />
        )}
        <style>{CSS}</style>

        {/* Preview notice */}
        {preview && <div className="flex flex-wrap items-center justify-center gap-3 bg-amber-400 px-4 py-2 text-center text-sm font-medium text-amber-950">
          <span>Preview of the homepage with notes on what’s still to come. Search engines can’t see this copy.</span>
          <button onClick={() => setShowNotes((v) => !v)} className="rounded-full bg-amber-950 px-3 py-0.5 text-xs font-semibold text-amber-100 hover:bg-amber-900">
            {showNotes ? 'Hide notes' : 'Show notes'}
          </button>
        </div>}

        {/* ================= HERO ================= */}
        <section className="relative overflow-hidden">
          <div className="v2-dots absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:pb-28 lg:pt-24">
            <div>
              <div className="v2-in inline-flex items-center gap-2 rounded-full border border-[#008060]/25 bg-white px-3 py-1.5 text-sm font-medium text-[#0b3d2e]">
                <ShoppingDot /> Shopify development for growing brands
              </div>

              <h1 className="v2-in v2-d1 mt-7 font-serif text-[2.75rem] leading-[1.05] tracking-tight text-[#0b3d2e] sm:text-6xl lg:text-[4.5rem]">
                Your store should sell <em className="v2-underline not-italic">while you sleep.</em>
              </h1>

              <p className="v2-in v2-d2 mt-7 max-w-xl text-lg leading-relaxed text-stone-600 sm:text-xl">
                We design Shopify themes, build stores and write custom Shopify apps. We also ship our own apps, so we know the platform from the inside.
              </p>

              <div className="v2-in v2-d3 mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/start-project" className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#008060] px-8 py-4 font-semibold text-white shadow-lg shadow-[#008060]/25 transition hover:bg-[#006e52]">
                  Get a free store review <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <a href="#apps" className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-8 py-4 font-semibold text-[#0b3d2e] transition hover:border-[#0b3d2e]">
                  See our Shopify apps
                </a>
              </div>

              <dl className="v2-in v2-d4 mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-stone-200 pt-8">
                {[['500+', 'projects delivered'], ['98%', 'client satisfaction'], ['15+', 'years on the web']].map(([n, l]) => (
                  <div key={l}>
                    <dt className="font-serif text-3xl text-[#0b3d2e] sm:text-4xl">{n}</dt>
                    <dd className="mt-1 text-sm text-stone-500">{l}</dd>
                  </div>
                ))}
              </dl>
              <Note className="mt-4">your Upwork profile link or rating, so buyers can check these numbers.</Note>
            </div>

            <div className="v2-in v2-d2 mx-auto w-full max-w-md lg:max-w-none">
              <StoreReviewCard />
            </div>
          </div>
        </section>

        {/* ================= SITUATIONS ================= */}
        <section className="border-y border-stone-200 bg-white py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#008060]">Where are you now?</span>
                <h2 className="mt-3 font-serif text-4xl leading-tight text-[#0b3d2e] sm:text-5xl">Start from where your store is today.</h2>
              </div>
              <Link to="/shopify" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0b3d2e] hover:text-[#008060]">
                All Shopify services <ArrowUpRight size={16} />
              </Link>
            </Reveal>

            <div className="grid gap-px overflow-hidden rounded-3xl border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-3">
              {situations.map(({ icon: Icon, when, title, text }, i) => (
                <div key={title} className="bg-white">
                <Reveal delay={(i % 3) * 80} className="h-full">
                  <Link to="/start-project" className="group flex h-full flex-col p-8 transition-colors hover:bg-[#f3f9f6]">
                    <div className="mb-6 flex items-center justify-between">
                      <Icon className="text-[#008060]" size={26} />
                      <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">{when}</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#0b3d2e]">{title}</h3>
                    <p className="mt-2 flex-1 text-stone-600">{text}</p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#008060] opacity-0 transition group-hover:opacity-100">
                      Talk about this <ArrowRight size={15} />
                    </span>
                  </Link>
                </Reveal>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= OUR APPS ================= */}
        <section id="apps" className="scroll-mt-20 bg-[#0b3d2e] py-24 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
              <Reveal>
                <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#95bf47]">Proof, not promises</span>
                <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">We don’t just build on Shopify. We build for it.</h2>
                <p className="mt-6 text-lg leading-relaxed text-white/70">
                  These are our own Shopify apps. Building them means working with themes, app extensions, billing and the Shopify API every day, and your store gets that experience.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {['Liquid', 'Online Store 2.0', 'Theme app extensions', 'Admin GraphQL API', 'Polaris', 'Metafields'].map((t) => (
                    <span key={t} className="rounded-full border border-white/15 px-3 py-1 text-sm text-white/70">{t}</span>
                  ))}
                </div>
              </Reveal>

              <div className="grid gap-4 sm:grid-cols-2">
                {apps.map((a, i) => (
                  <Reveal key={a.name} delay={i * 70} className={i === 0 ? 'sm:col-span-2' : ''}>
                    <a href={a.url} target="_blank" rel="noopener noreferrer" className="group flex h-full gap-4 rounded-2xl bg-white p-6 text-stone-900 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/30">
                      <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl font-serif text-xl font-bold ${a.tone}`}>{a.name[0]}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#0b3d2e]">{a.name}</h3>
                          <ArrowUpRight size={15} className="text-stone-400 transition group-hover:text-[#008060]" />
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-stone-600">{a.text}</p>
                      </div>
                    </a>
                  </Reveal>
                ))}
              </div>
            </div>
            <div className="mt-6"><Note>which apps are live on the Shopify App Store, so the cards can link to their listings.</Note></div>
          </div>
        </section>

        {/* ================= CASE STUDY ================= */}
        <section className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <Reveal>
            <Link to="/case-studies/reviews-rewards" className="group grid overflow-hidden rounded-[2rem] border border-stone-200 bg-white lg:grid-cols-[1.2fr_1fr]">
              <div className="p-8 sm:p-12">
                <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#008060]">Case study</span>
                <h2 className="mt-4 font-serif text-3xl leading-tight text-[#0b3d2e] sm:text-4xl">
                  One custom app replaced Yotpo for Doomlings.
                </h2>
                <p className="mt-5 text-lg text-stone-600">
                  Reviews, photo and video reviews, AI review insights and a points-based loyalty program in one Shopify app. Every member, point balance and review moved over with no data lost.
                </p>
                <span className="mt-8 inline-flex items-center gap-2 font-semibold text-[#008060] transition-all group-hover:gap-3">
                  Read the case study <ArrowRight size={18} />
                </span>
              </div>
              <div className="grid grid-cols-2 gap-px bg-stone-200">
                {[
                  ['Built', 'Custom Shopify app'],
                  ['Replaced', 'Yotpo reviews and loyalty'],
                  ['Data lost', 'None'],
                  ['Status', 'Live in production'],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col justify-end bg-[#f3f9f6] p-6">
                    <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">{k}</div>
                    <div className="mt-1 font-serif text-xl text-[#0b3d2e]">{v}</div>
                  </div>
                ))}
              </div>
            </Link>
          </Reveal>
          <div className="mt-4"><Note>one or two more Shopify clients with a result in numbers (sales, speed or conversion), and permission to name them.</Note></div>
        </section>

        {/* ================= PROCESS ================= */}
        <section className="border-y border-stone-200 bg-white py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto mb-16 max-w-2xl text-center">
              <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#008060]">How it works</span>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-[#0b3d2e] sm:text-5xl">You always know what happens next.</h2>
            </Reveal>
            <ol className="grid gap-6 md:grid-cols-4">
              {steps.map((s, i) => (
                <Reveal key={s.title} delay={i * 100}>
                  <li className="flex h-full flex-col rounded-3xl border border-stone-200 bg-[#fbfaf7] p-7">
                    <span className="font-serif text-5xl text-[#008060]/25">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="mt-4 text-lg font-bold text-[#0b3d2e]">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{s.text}</p>
                    <div className="mt-6 flex items-center gap-2 border-t border-stone-200 pt-4 text-sm font-medium text-[#0b3d2e]">
                      <Check size={16} className="text-[#008060]" /> {s.get}
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ================= WHY ================= */}
        <section className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: UserRound, title: 'You talk to the developer', text: 'No account managers in the middle. The person you message is the person writing the code.' },
              { icon: ShieldCheck, title: 'One price, agreed first', text: 'Scope and price are fixed before work starts, so the bill never surprises you.' },
              { icon: Boxes, title: 'Fewer apps, faster store', text: 'We build what you need into the theme instead of stacking paid apps that slow pages down.' },
            ].map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 90}>
                <div className="h-full rounded-3xl bg-[#e7f5ef] p-8">
                  <Icon className="text-[#008060]" size={28} />
                  <h3 className="mt-5 text-xl font-bold text-[#0b3d2e]">{title}</h3>
                  <p className="mt-2 text-stone-700">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= TESTIMONIALS (from the database) ================= */}
        <div className="border-t border-stone-200 bg-white">
          <Testimonials title="What our clients say" />
          {showNotes && (
            <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
              <Note>these reviews come from your admin and are mostly print and web clients. Shopify client reviews would fit better, and the one from Sakib Manzoor is placeholder text.</Note>
            </div>
          )}
        </div>

        {/* ================= FAQ ================= */}
        <section className="mx-auto w-full max-w-3xl px-4 py-24 sm:px-6">
          <Reveal className="mb-10 text-center">
            <h2 className="font-serif text-4xl text-[#0b3d2e]">Questions store owners ask</h2>
            <Note className="mt-4">check that these answers match how you work.</Note>
          </Reveal>
          <div className="divide-y divide-stone-200 rounded-3xl border border-stone-200 bg-white">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q}>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-[#0b3d2e]"
                    aria-expanded={isOpen}
                  >
                    {f.q}
                    <ChevronDown size={18} className={`flex-shrink-0 text-stone-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <p className="overflow-hidden px-6 text-stone-600"><span className="block pb-5">{f.a}</span></p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="px-4 pb-24 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[#008060] px-6 py-20 text-center text-white sm:px-12">
              <div className="v2-rings absolute inset-0" aria-hidden />
              <div className="relative">
                <Sparkles className="mx-auto mb-6 text-[#c8e6a0]" size={32} />
                <h2 className="mx-auto max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">Find out what your store is missing.</h2>
                <p className="mx-auto mt-6 max-w-xl text-lg text-white/80">
                  Send us your store link. We’ll reply with a short list of what to fix first, free and with no obligation.
                </p>
                <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link to="/start-project" className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-9 py-4 font-semibold text-[#0b3d2e] transition hover:bg-[#f3f9f6]">
                    Get my free store review <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link to="/contact" className="inline-flex items-center justify-center rounded-full border border-white/40 px-9 py-4 font-semibold text-white transition hover:bg-white/10">
                    Ask a question
                  </Link>
                </div>
                <p className="mt-8 text-sm text-white/60">
                  Not on Shopify? We also build <Link to="/wordpress" className="underline">WordPress sites</Link> and <Link to="/web-dev" className="underline">custom web apps</Link>.
                </p>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </NotesContext.Provider>
  );
};

const ShoppingDot: React.FC = () => (
  <span className="relative flex h-2.5 w-2.5">
    <span className="v2-ping absolute inline-flex h-full w-full rounded-full bg-[#95bf47] opacity-75" />
    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#008060]" />
  </span>
);

/* ---------- page-only styles ---------- */

const CSS = `
.v2-dots{pointer-events:none;background-image:radial-gradient(rgba(11,61,46,.12) 1px,transparent 1px);background-size:22px 22px;
  -webkit-mask-image:radial-gradient(ellipse 60% 70% at 80% 40%,#000 30%,transparent 75%);mask-image:radial-gradient(ellipse 60% 70% at 80% 40%,#000 30%,transparent 75%)}
.v2-underline{background-image:linear-gradient(#95bf47,#95bf47);background-repeat:no-repeat;background-size:0% .18em;background-position:0 92%;animation:v2-line 1.1s .6s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes v2-line{to{background-size:100% .18em}}
.v2-rings{pointer-events:none;background:
  radial-gradient(circle at 15% 120%,transparent 0 18rem,rgba(255,255,255,.07) 18rem 18.1rem,transparent 18.1rem 24rem,rgba(255,255,255,.05) 24rem 24.1rem,transparent 24.1rem),
  radial-gradient(circle at 90% -20%,transparent 0 14rem,rgba(255,255,255,.07) 14rem 14.1rem,transparent 14.1rem 20rem,rgba(255,255,255,.05) 20rem 20.1rem,transparent 20.1rem)}
.v2-ping{animation:v2-ping 1.8s cubic-bezier(0,0,.2,1) infinite}
@keyframes v2-ping{75%,100%{transform:scale(2.2);opacity:0}}
.v2-in{animation:v2-in .8s cubic-bezier(.2,.7,.2,1) both}
.v2-d1{animation-delay:.08s}.v2-d2{animation-delay:.16s}.v2-d3{animation-delay:.24s}.v2-d4{animation-delay:.32s}
@keyframes v2-in{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
.v2-reveal{opacity:0;transform:translateY(24px);transition:opacity .7s cubic-bezier(.2,.7,.2,1),transform .7s cubic-bezier(.2,.7,.2,1)}
.v2-reveal-in{opacity:1;transform:none}
@media (prefers-reduced-motion: reduce){
  .v2-in,.v2-ping,.v2-underline{animation:none!important}
  .v2-underline{background-size:100% .18em}
  .v2-reveal{opacity:1;transform:none;transition:none}
}
`;

export default HomeV2;
