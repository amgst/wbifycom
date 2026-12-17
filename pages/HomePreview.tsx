import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Bot, Check, Code, Film, FlaskConical, Globe, LayoutTemplate,
  MessageSquareText, PenTool, Puzzle, RefreshCw, ShoppingBag, Sparkles, Star, Workflow, Zap,
} from 'lucide-react';
import SEO from '../components/SEO';
import Testimonials from '../components/Testimonials';

// Preview of the proposed Shopify-first homepage (from the "Plan to grow
// Wbify" doc). It lives at /home-preview, is noindex, is kept out of the
// prerender list, sitemap and llms.txt, and does not replace "/" until the
// owner approves it. Amber notes mark details still to come from the owner;
// the banner at the top can hide them to see the clean design.

/* ---------- helpers ---------- */

const NotesContext = createContext(true);

const Note: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const show = useContext(NotesContext);
  if (!show) return null;
  return (
    <span className={`inline-flex items-start gap-1.5 rounded-lg border border-dashed border-amber-400/70 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-300 ${className}`}>
      <span className="font-bold">Needs your input:</span> {children}
    </span>
  );
};

function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className = '' }) => {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`hp-reveal ${inView ? 'hp-reveal-in' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

const CountUp: React.FC<{ to: number; suffix?: string }> = ({ to, suffix = '' }) => {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setValue(to); return; }
    const start = performance.now();
    const duration = 1400;
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, to]);
  return <span ref={ref}>{value}{suffix}</span>;
};

// Card whose border and background light up under the pointer.
const GlowCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div onMouseMove={onMove} className={`hp-glow group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm transition-colors hover:border-white/20 ${className}`}>
      {children}
    </div>
  );
};

const ROTATING = ['built by one team.', 'powered by smart AI.', 'cared for after launch.'];

const RotatingWords: React.FC = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % ROTATING.length), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="relative block h-[1.2em] overflow-hidden">
      {ROTATING.map((word, n) => (
        <span
          key={word}
          className={`hp-gradient-text absolute inset-x-0 top-0 transition-all duration-700 ease-out ${n === i ? 'translate-y-0 opacity-100' : n === (i + ROTATING.length - 1) % ROTATING.length ? '-translate-y-full opacity-0' : 'translate-y-full opacity-0'}`}
        >
          {word}
        </span>
      ))}
    </span>
  );
};

const SUMMARY = 'Customers love the print quality and fast shipping. A few say sizes run small, so a size guide on the product page would help.';

const TypedSummary: React.FC = () => {
  const { ref, inView } = useInView<HTMLParagraphElement>(0.3);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setN(SUMMARY.length); return; }
    const id = setInterval(() => setN((c) => (c >= SUMMARY.length ? c : c + 1)), 22);
    return () => clearInterval(id);
  }, [inView]);
  return (
    <p ref={ref} className="text-sm leading-relaxed text-slate-200 min-h-[4.5rem]">
      {SUMMARY.slice(0, n)}
      <span className={`ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-emerald-300 ${n >= SUMMARY.length ? 'animate-pulse' : ''}`} />
    </p>
  );
};

/* ---------- content ---------- */

const stack = [
  'Liquid', 'Online Store 2.0 themes', 'Theme app extensions', 'Shopify Admin GraphQL', 'Polaris',
  'UI extensions', 'Metafields', 'Claude API', 'React Router', 'TypeScript', 'PostgreSQL', 'Vercel',
];

const packages = [
  {
    name: 'Launch',
    tagline: 'Get selling fast',
    points: ['Theme-based store, set up and ready to sell', 'Products, payments and shipping set up', 'Fixed scope and a fixed price'],
    cta: 'Start a Launch store',
    note: 'the fixed price for Launch.',
  },
  {
    name: 'Growth',
    tagline: 'A store built around your brand',
    points: ['Custom-designed store', 'Ready-made Sectionova sections', 'Speed and SEO work, plus app setup', 'AI-assisted product content, edited by people'],
    cta: 'Start a Growth store',
    note: 'the fixed price for Growth.',
    featured: true,
  },
  {
    name: 'Custom',
    tagline: 'Apps, AI features and integrations',
    points: ['Custom Shopify apps and integrations', 'AI features such as review summaries', 'Scoped on a paid discovery call'],
    cta: 'Book a discovery call',
    note: 'the discovery call price.',
  },
];

const steps = [
  { title: 'Discover', text: 'We learn what you sell, who buys it and what is holding the store back.' },
  { title: 'Design', text: 'Mockups of your key pages, shaped around your brand and your customers.' },
  { title: 'Build', text: 'Clean Shopify code, apps and AI features where they earn their place.' },
  { title: 'Launch and care', text: 'We go live together, then keep the store fast and up to date.' },
];

const addOns = [
  { icon: Globe, title: 'WordPress', path: '/wordpress' },
  { icon: Code, title: 'Custom web apps', path: '/web-dev' },
  { icon: PenTool, title: 'Branding and graphics', path: '/graphics' },
  { icon: Film, title: 'Video and animation', path: '/video-animation' },
  { icon: Bot, title: 'AI and automation', path: '/ai-services' },
];

/* ---------- page ---------- */

const HomePreview: React.FC = () => {
  const [showNotes, setShowNotes] = useState(true);
  const heroRef = useRef<HTMLElement | null>(null);

  const onHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--hx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--hy', `${(y + 0.5) * 100}%`);
    el.style.setProperty('--tx', `${x * -10}deg`);
    el.style.setProperty('--ty', `${y * 8}deg`);
  };

  return (
    <NotesContext.Provider value={showNotes}>
      <div className="flex flex-col min-h-screen bg-[#05070d] text-white">
        <SEO title="Homepage preview | wbify" description="Preview of the proposed wbify homepage. Not live." noindex />
        <style>{CSS}</style>

        {/* Preview notice, shown only on this page */}
        <div className="relative z-30 flex flex-wrap items-center justify-center gap-3 bg-amber-400 px-4 py-2 text-center text-sm font-medium text-amber-950">
          <span>Preview of the new homepage. It isn’t live and search engines can’t see it.</span>
          <button
            onClick={() => setShowNotes((v) => !v)}
            className="rounded-full bg-amber-950 px-3 py-0.5 text-xs font-semibold text-amber-100 hover:bg-amber-900"
          >
            {showNotes ? 'Hide notes' : 'Show notes'}
          </button>
        </div>

        {/* ================= HERO ================= */}
        <section ref={heroRef} onMouseMove={onHeroMove} className="hp-hero relative overflow-hidden">
          <div className="hp-aurora" aria-hidden />
          <div className="hp-grid absolute inset-0" aria-hidden />
          <div className="hp-spot absolute inset-0" aria-hidden />

          <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-4 pb-24 pt-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pb-32 lg:pt-28">
            <div className="space-y-8">
              <div className="hp-in inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-4 text-sm text-slate-300 backdrop-blur">
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">New</span>
                Shopify themes, apps and AI features for US brands
              </div>

              <h1 className="hp-in hp-d1 text-[2.6rem] font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                Shopify stores that sell,
                <RotatingWords />
              </h1>

              <p className="hp-in hp-d2 max-w-xl text-lg leading-relaxed text-slate-400 sm:text-xl">
                We design custom Shopify themes, build apps, and add AI where it helps your customers buy. One team from first sketch to long after launch.
              </p>

              <div className="hp-in hp-d3 flex flex-col gap-4 sm:flex-row">
                <Link to="/start-project" className="hp-btn group inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold text-slate-950">
                  Start your Shopify project
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <a href="#work" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-8 py-4 font-medium text-white backdrop-blur transition hover:bg-white/10">
                  See our work
                </a>
              </div>

              <div className="hp-in hp-d4 flex flex-wrap gap-x-10 gap-y-6 border-t border-white/10 pt-8">
                {[
                  { to: 500, suffix: '+', label: 'Projects delivered' },
                  { to: 98, suffix: '%', label: 'Client satisfaction' },
                  { to: 15, suffix: '+', label: 'Years building for the web' },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="text-3xl font-bold tabular-nums sm:text-4xl"><CountUp to={s.to} suffix={s.suffix} /></div>
                    <div className="mt-1 text-sm text-slate-400">{s.label}</div>
                  </div>
                ))}
              </div>
              <Note>your Upwork profile link, so buyers can check these numbers.</Note>
            </div>

            {/* Hero visual: a storefront with an AI review summary */}
            <div className="hp-in hp-d2 relative [perspective:1400px]">
              <div className="hp-tilt relative">
                <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-emerald-500/25 via-cyan-400/10 to-violet-500/25 blur-2xl" aria-hidden />
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020]/90 shadow-2xl shadow-emerald-500/10">
                  <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                    <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                    <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                    <span className="ml-3 flex-1 rounded-md bg-white/5 px-3 py-1 text-xs text-slate-400">yourbrand.com</span>
                  </div>
                  <div className="space-y-5 p-5">
                    <div className="hp-banner flex h-28 items-end rounded-xl p-4">
                      <div>
                        <div className="text-xs uppercase tracking-widest text-white/70">New collection</div>
                        <div className="text-xl font-bold">Made to be worn</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {['from-rose-400/40 to-orange-300/30', 'from-sky-400/40 to-indigo-400/30', 'from-emerald-400/40 to-teal-300/30'].map((g, n) => (
                        <div key={g} className="space-y-2">
                          <div className={`hp-float aspect-square rounded-lg bg-gradient-to-br ${g}`} style={{ animationDelay: `${n * 0.6}s` }} />
                          <div className="h-2 w-4/5 rounded bg-white/15" />
                          <div className="h-2 w-2/5 rounded bg-white/10" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating AI card */}
                <div className="hp-bob absolute -bottom-10 -left-4 w-[19rem] rounded-2xl border border-emerald-400/30 bg-[#0a1a17]/95 p-4 shadow-2xl shadow-emerald-500/20 backdrop-blur sm:-left-10">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                      <Sparkles size={16} /> Customers say
                    </div>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-400">Example</span>
                  </div>
                  <TypedSummary />
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {['Print quality', 'Shipping', 'Sizing'].map((t) => (
                      <span key={t} className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11px] text-emerald-200">{t}</span>
                    ))}
                  </div>
                </div>

                {/* Floating section card */}
                <div className="hp-bob hp-bob-2 absolute -right-3 -top-8 hidden rounded-2xl border border-white/10 bg-[#11152a]/95 px-4 py-3 shadow-xl backdrop-blur sm:block">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300"><LayoutTemplate size={18} /></div>
                    <div>
                      <div className="text-xs text-slate-400">Sectionova</div>
                      <div className="text-sm font-semibold">Section added to theme</div>
                    </div>
                    <Check size={16} className="ml-1 text-emerald-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tech marquee */}
          <div className="relative z-10 border-y border-white/10 bg-white/[0.02] py-5">
            <div className="hp-marquee-mask overflow-hidden">
              <div className="hp-marquee flex w-max gap-10 whitespace-nowrap text-sm font-medium text-slate-400">
                {[...stack, ...stack].map((t, n) => (
                  <span key={n} className="flex items-center gap-10">
                    {t}<span className="h-1 w-1 rounded-full bg-emerald-400/60" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= SERVICES BENTO ================= */}
        <section className="relative mx-auto w-full max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
          <Reveal className="mb-14 max-w-2xl">
            <span className="text-sm font-semibold uppercase tracking-widest text-emerald-400">What we build</span>
            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Everything your store needs, <span className="hp-gradient-text">under one roof.</span></h2>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-6">
            <Reveal className="md:col-span-4">
              <GlowCard className="h-full p-8">
                <div className="flex h-full flex-col gap-8 lg:flex-row">
                  <div className="flex-1">
                    <LayoutTemplate className="mb-5 text-emerald-300" size={30} />
                    <h3 className="mb-2 text-2xl font-bold">Custom Shopify themes</h3>
                    <p className="text-slate-400">Themes designed around your brand and products, built on Online Store 2.0 so your team can edit every section without code.</p>
                  </div>
                  <div className="flex-1 space-y-2" aria-hidden>
                    {['Hero banner', 'Featured collection', 'Customer reviews', 'Newsletter'].map((s, n) => (
                      <div key={s} className="hp-slide flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300" style={{ animationDelay: `${n * 0.15}s` }}>
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />{s}
                        <span className="ml-auto text-xs text-slate-500">Section</span>
                      </div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </Reveal>

            <Reveal delay={100} className="md:col-span-2">
              <GlowCard className="h-full p-8">
                <Puzzle className="mb-5 text-cyan-300" size={30} />
                <h3 className="mb-2 text-2xl font-bold">Shopify apps</h3>
                <p className="mb-6 text-slate-400">Custom apps and integrations for what the app store can’t do well.</p>
                <pre className="overflow-hidden rounded-xl border border-white/10 bg-black/40 p-4 text-xs leading-relaxed text-slate-300" aria-hidden>
{`{% render 'reviews',
   product: product %}`}
                </pre>
              </GlowCard>
            </Reveal>

            <Reveal className="md:col-span-2">
              <GlowCard className="h-full p-8">
                <ShoppingBag className="mb-5 text-violet-300" size={30} />
                <h3 className="mb-2 text-2xl font-bold">Store builds and migrations</h3>
                <p className="text-slate-400">New stores set up and ready to sell, and moves to Shopify from other platforms.</p>
              </GlowCard>
            </Reveal>

            <Reveal delay={100} className="md:col-span-2">
              <GlowCard className="h-full p-8">
                <Sparkles className="mb-5 text-emerald-300" size={30} />
                <h3 className="mb-2 text-2xl font-bold">AI features</h3>
                <p className="text-slate-400">Review summaries, product content and automations built into your store and your workflow.</p>
              </GlowCard>
            </Reveal>

            <Reveal delay={200} className="md:col-span-2">
              <GlowCard className="h-full p-8">
                <RefreshCw className="mb-5 text-amber-300" size={30} />
                <h3 className="mb-2 text-2xl font-bold">Care after launch</h3>
                <p className="text-slate-400">A monthly plan for updates, small changes, speed checks and a report.</p>
              </GlowCard>
            </Reveal>
          </div>
        </section>

        {/* ================= AI SECTION ================= */}
        <section className="relative overflow-hidden border-y border-white/10 py-28">
          <div className="hp-ai-bg absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm font-semibold text-emerald-300">
                <Sparkles size={15} /> AI, built in
              </span>
              <h2 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                AI that works inside your store, <span className="hp-gradient-text">not just in the pitch.</span>
              </h2>
              <p className="mt-5 text-lg text-slate-400">
                We already ship AI in production Shopify apps. We add it where it saves your team time or helps a shopper decide, and leave it out where it doesn’t.
              </p>
              <div className="mt-10 space-y-5">
                {[
                  { icon: MessageSquareText, title: 'Review summaries', text: 'Hundreds of reviews turned into a short “Customers say” note on each product, plus reports on what to fix. Built with the Claude API in our Reviews & Rewards app.' },
                  { icon: Zap, title: 'Product content', text: 'Drafts of product descriptions and emails, edited by people so they sound like your brand.' },
                  { icon: Workflow, title: 'Automations', text: 'Orders, forms, CRM and email connected, so repeat work runs on its own.' },
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="flex gap-4">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-300"><Icon size={20} /></div>
                    <div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={150}>
              <div className="relative">
                <div className="absolute -inset-8 rounded-[2.5rem] bg-gradient-to-br from-emerald-500/20 via-transparent to-violet-500/20 blur-3xl" aria-hidden />
                <div className="relative rounded-3xl border border-white/10 bg-[#0a0f1c]/90 p-6 backdrop-blur">
                  <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-2"><Bot size={14} className="text-emerald-300" /> Review insights</span>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 uppercase tracking-wider">Example</span>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      'The print is so crisp, love it!',
                      'Arrived in two days. Runs a bit small.',
                      'Great quality, ordering a second one.',
                    ].map((r, n) => (
                      <div key={r} className="hp-slide flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300" style={{ animationDelay: `${n * 0.2}s` }}>
                        <span className="flex gap-0.5 text-amber-300">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={11} fill="currentColor" />)}</span>
                        {r}
                      </div>
                    ))}
                  </div>
                  <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-400/50" />
                    <Sparkles size={14} className="hp-spin text-emerald-300" />
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-400/50" />
                  </div>
                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.07] p-4">
                    <div className="mb-2 text-sm font-semibold text-emerald-300">Customers say</div>
                    <TypedSummary />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= CASE STUDY ================= */}
        <section id="work" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-28 sm:px-6 lg:px-8">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-sm font-semibold uppercase tracking-widest text-emerald-400">Our work</span>
              <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Shopify work you can check.</h2>
            </div>
            <Link to="/portfolio?category=Shopify" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white">
              Full portfolio <ArrowUpRight size={16} />
            </Link>
          </Reveal>

          <Reveal>
            <Link to="/case-studies/reviews-rewards" className="group block">
              <GlowCard className="p-8 md:p-12">
                <div className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
                  <div className="space-y-5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-medium text-emerald-300">
                      Case study · Custom Shopify app
                    </span>
                    <h3 className="text-3xl font-bold leading-tight md:text-4xl">Reviews &amp; Rewards: one app replacing a costly SaaS stack</h3>
                    <p className="text-lg text-slate-400">
                      For Doomlings, a fast-growing tabletop game brand: product reviews, photo and video reviews, AI review insights and a points-based loyalty program in one app, moved off Yotpo with no data lost.
                    </p>
                    <span className="inline-flex items-center gap-2 font-semibold text-emerald-300 transition-all group-hover:gap-3">
                      Read the case study <ArrowRight size={18} />
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ['Reviews', 'Photo and video'],
                      ['Loyalty', 'Points and rewards'],
                      ['AI insights', 'Claude API'],
                      ['Status', 'Live in production'],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="text-xs uppercase tracking-wider text-slate-500">{k}</div>
                        <div className="mt-1 font-semibold">{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </GlowCard>
            </Link>
          </Reveal>

          {showNotes && (
            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[2, 3, 4, 5].map((n) => (
                <div key={n} className="rounded-2xl border border-dashed border-amber-400/50 bg-amber-400/5 p-5 text-sm text-amber-200">
                  <div className="mb-1 font-semibold">Case study {n}</div>
                  Needs your input: a Shopify client, the problem, what you built and one result with a number.
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ================= PACKAGES ================= */}
        <section id="packages" className="relative scroll-mt-20 overflow-hidden border-t border-white/10 py-28">
          <div className="absolute left-1/2 top-0 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" aria-hidden />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto mb-16 max-w-2xl text-center">
              <span className="text-sm font-semibold uppercase tracking-widest text-emerald-400">Packages</span>
              <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Pick a package, not an estimate.</h2>
              <p className="mt-4 text-lg text-slate-400">Clear scope and a clear price, so you know what you get before we start.</p>
            </Reveal>

            <div className="grid gap-6 md:grid-cols-3">
              {packages.map((pkg, n) => (
                <Reveal key={pkg.name} delay={n * 100}>
                  <div className={`relative h-full rounded-3xl p-[1px] ${pkg.featured ? 'hp-border' : 'bg-white/10'}`}>
                    <div className="flex h-full flex-col rounded-3xl bg-[#080c16] p-8">
                      {pkg.featured && (
                        <span className="mb-4 w-max rounded-full bg-emerald-400 px-3 py-1 text-xs font-bold text-slate-950">Recommended</span>
                      )}
                      <h3 className="text-2xl font-bold">{pkg.name}</h3>
                      <p className="mt-1 text-slate-400">{pkg.tagline}</p>
                      <div className="mt-6 text-3xl font-bold text-slate-500">$ —</div>
                      <Note className="mt-2">{pkg.note}</Note>
                      <ul className="mb-8 mt-6 flex-1 space-y-3">
                        {pkg.points.map((p) => (
                          <li key={p} className="flex gap-3 text-slate-300">
                            <Check size={18} className="mt-0.5 flex-shrink-0 text-emerald-400" /> {p}
                          </li>
                        ))}
                      </ul>
                      <Link
                        to="/start-project"
                        className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition ${pkg.featured ? 'hp-btn text-slate-950' : 'border border-white/15 hover:bg-white/5'}`}
                      >
                        {pkg.cta} <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-6">
              <GlowCard className="grid items-center gap-8 p-8 md:grid-cols-[1fr_auto] md:p-10">
                <div>
                  <div className="mb-3 flex items-center gap-3">
                    <RefreshCw className="text-emerald-300" size={22} />
                    <h3 className="text-2xl font-bold">Care plan</h3>
                  </div>
                  <p className="mb-5 text-slate-400">A monthly plan that keeps your store fast, up to date and improving after launch.</p>
                  <div className="flex flex-wrap gap-2">
                    {['Theme and app updates', 'Small changes each month', 'Speed checks', 'A monthly report'].map((c) => (
                      <span key={c} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300">{c}</span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-start gap-3">
                  <Note>the monthly price.</Note>
                  <Link to="/contact" className="hp-btn inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-slate-950">
                    Ask about care plans <ArrowRight size={16} />
                  </Link>
                </div>
              </GlowCard>
            </Reveal>
          </div>
        </section>

        {/* ================= PROCESS ================= */}
        <section className="mx-auto w-full max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
          <Reveal className="mb-16 max-w-2xl">
            <span className="text-sm font-semibold uppercase tracking-widest text-emerald-400">How we work</span>
            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">From first call to a store that keeps improving.</h2>
          </Reveal>
          <div className="relative grid gap-8 md:grid-cols-4">
            <div className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-emerald-400/0 via-emerald-400/50 to-violet-400/0 md:block" aria-hidden />
            {steps.map((s, n) => (
              <Reveal key={s.title} delay={n * 120}>
                <div className="relative">
                  <div className="relative z-10 mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#0b1020] font-bold text-emerald-300 shadow-lg shadow-emerald-500/10">
                    {String(n + 1).padStart(2, '0')}
                  </div>
                  <h3 className="mb-2 text-xl font-bold">{s.title}</h3>
                  <p className="text-slate-400">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= SECTIONOVA ================= */}
        <section className="mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6 lg:px-8">
          <Reveal>
            <GlowCard className="grid items-center gap-10 p-8 md:grid-cols-[1fr_auto] md:p-12">
              <div>
                <span className="text-sm font-semibold uppercase tracking-widest text-violet-300">From the same team</span>
                <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Sectionova: ready-made sections for any Shopify theme</h2>
                <p className="mt-4 max-w-2xl text-lg text-slate-400">
                  Our own Shopify app adds ready-made page sections, each with the same spacing and layout settings, to any theme. It’s coming soon to the Shopify App Store, and every Growth store gets it.
                </p>
              </div>
              <div className="relative h-44 w-56" aria-hidden>
                {[0, 1, 2].map((n) => (
                  <div
                    key={n}
                    className="hp-stack absolute inset-x-0 h-14 rounded-xl border border-white/10 bg-gradient-to-r from-violet-500/30 to-emerald-400/20 backdrop-blur"
                    style={{ top: `${n * 3.6}rem`, animationDelay: `${n * 0.4}s` }}
                  />
                ))}
              </div>
            </GlowCard>
          </Reveal>
        </section>

        {/* ================= TESTIMONIALS (from the database; hides when empty) ================= */}
        <div className="bg-white text-slate-900">
          <Testimonials title="What our clients say" />
        </div>
        {showNotes && (
          <div className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
            <Note>client permission to show real names, photos and store links on testimonials, and your Shopify Partner Directory link once you have reviews there.</Note>
          </div>
        )}

        {/* ================= ADD-ONS ================= */}
        <section className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <Reveal className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">Need more than a store?</h2>
            <p className="mt-3 text-lg text-slate-400">We also build WordPress sites, custom web apps, brands, video and AI automations, on their own or alongside your store.</p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {addOns.map(({ icon: Icon, title, path }, n) => (
              <Reveal key={path} delay={n * 60}>
                <Link to={path} className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-emerald-400/40 hover:bg-white/[0.06]">
                  <Icon className="text-slate-400 transition group-hover:text-emerald-300" size={22} />
                  <span className="font-semibold">{title}</span>
                  <ArrowUpRight size={16} className="ml-auto text-slate-600 transition group-hover:text-emerald-300" />
                </Link>
              </Reveal>
            ))}
          </div>
          <Link to="/subwebs" className="mt-8 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-white">
            <FlaskConical size={16} /> Wbify Labs: tools and side projects
          </Link>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="relative overflow-hidden border-t border-white/10 py-32">
          <div className="hp-aurora opacity-70" aria-hidden />
          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
            <Reveal>
              <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">
                Let’s build a store <span className="hp-gradient-text">people remember.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-xl text-slate-400">
                Tell us what you sell and what isn’t working yet. We’ll suggest the package that fits, or a custom plan if none does.
              </p>
              <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
                <Link to="/start-project" className="hp-btn group inline-flex items-center justify-center gap-2 rounded-full px-10 py-5 text-lg font-semibold text-slate-950">
                  Start your Shopify project <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <Link to="/contact" className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-10 py-5 text-lg font-medium backdrop-blur transition hover:bg-white/10">
                  Contact us
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </NotesContext.Provider>
  );
};

/* ---------- page-only styles ---------- */

const CSS = `
.hp-gradient-text{background:linear-gradient(90deg,#34d399,#22d3ee 45%,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;background-size:200% auto;animation:hp-shine 6s linear infinite}
@keyframes hp-shine{to{background-position:200% center}}

.hp-aurora{position:absolute;inset:-20%;pointer-events:none;background:
  radial-gradient(40% 35% at 20% 30%,rgba(16,185,129,.28),transparent 70%),
  radial-gradient(35% 30% at 80% 20%,rgba(139,92,246,.25),transparent 70%),
  radial-gradient(40% 35% at 60% 80%,rgba(34,211,238,.18),transparent 70%);
  filter:blur(20px);animation:hp-drift 18s ease-in-out infinite alternate}
@keyframes hp-drift{0%{transform:translate3d(0,0,0) rotate(0)}50%{transform:translate3d(3%,-2%,0) rotate(6deg)}100%{transform:translate3d(-3%,2%,0) rotate(-4deg)}}

.hp-grid{pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px;
  -webkit-mask-image:radial-gradient(ellipse 70% 60% at 50% 40%,#000 40%,transparent 100%);mask-image:radial-gradient(ellipse 70% 60% at 50% 40%,#000 40%,transparent 100%)}
.hp-spot{background:radial-gradient(500px circle at var(--hx,60%) var(--hy,40%),rgba(52,211,153,.10),transparent 60%);pointer-events:none}
.hp-tilt{transform:rotateY(var(--tx,-6deg)) rotateX(var(--ty,4deg));transition:transform .4s ease-out;transform-style:preserve-3d}

.hp-banner{background:linear-gradient(120deg,#0f766e,#4338ca 60%,#7c3aed);background-size:200% 200%;animation:hp-pan 8s ease infinite}
@keyframes hp-pan{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}

.hp-btn{background:linear-gradient(90deg,#34d399,#22d3ee);box-shadow:0 10px 40px -10px rgba(52,211,153,.6);transition:transform .2s,box-shadow .2s}
.hp-btn:hover{transform:translateY(-2px);box-shadow:0 18px 50px -12px rgba(52,211,153,.8)}

.hp-border{background:conic-gradient(from var(--hp-a,0deg),#34d399,#22d3ee,#a78bfa,#34d399);animation:hp-rot 6s linear infinite}
@property --hp-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes hp-rot{to{--hp-a:360deg}}

.hp-glow::before{content:'';position:absolute;inset:0;border-radius:inherit;opacity:0;transition:opacity .3s;pointer-events:none;
  background:radial-gradient(420px circle at var(--mx,50%) var(--my,50%),rgba(52,211,153,.12),transparent 60%)}
.hp-glow:hover::before{opacity:1}
.hp-glow>*{position:relative}

.hp-ai-bg{pointer-events:none;background:radial-gradient(60% 60% at 80% 50%,rgba(16,185,129,.10),transparent 70%),radial-gradient(50% 50% at 10% 80%,rgba(139,92,246,.10),transparent 70%)}

.hp-marquee{animation:hp-scroll 40s linear infinite}
.hp-marquee-mask{-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
@keyframes hp-scroll{to{transform:translateX(-50%)}}

.hp-float{animation:hp-float 5s ease-in-out infinite}
@keyframes hp-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.hp-bob{animation:hp-bob 6s ease-in-out infinite}
.hp-bob-2{animation-delay:-3s}
@keyframes hp-bob{0%,100%{transform:translate3d(0,0,40px)}50%{transform:translate3d(0,-12px,40px)}}
.hp-spin{animation:hp-spin 4s linear infinite}
@keyframes hp-spin{to{transform:rotate(360deg)}}
.hp-slide{animation:hp-slide .7s ease-out both}
@keyframes hp-slide{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:none}}
.hp-stack{animation:hp-stack 4s ease-in-out infinite}
@keyframes hp-stack{0%,100%{transform:translateX(0)}50%{transform:translateX(10px)}}

.hp-in{animation:hp-in .8s cubic-bezier(.2,.7,.2,1) both}
.hp-d1{animation-delay:.08s}.hp-d2{animation-delay:.16s}.hp-d3{animation-delay:.24s}.hp-d4{animation-delay:.32s}
@keyframes hp-in{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}

.hp-reveal{opacity:0;transform:translateY(28px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.hp-reveal-in{opacity:1;transform:none}

@media (prefers-reduced-motion: reduce){
  .hp-gradient-text,.hp-aurora,.hp-banner,.hp-border,.hp-marquee,.hp-float,.hp-bob,.hp-spin,.hp-slide,.hp-stack,.hp-in{animation:none!important}
  .hp-reveal{opacity:1;transform:none;transition:none}
  .hp-tilt{transform:none}
}
`;

export default HomePreview;
