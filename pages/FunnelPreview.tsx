import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import {
  AlertTriangle, ArrowRight, Bot, Check, CheckCircle2, ChevronDown, Gauge, Link2, ListChecks,
  Loader2, Puzzle, ShoppingCart, Smartphone, Sparkles, Video, Wrench,
} from 'lucide-react';
import SEO from '../components/SEO';
import Testimonials from '../components/Testimonials';
import { submitContactMessage } from '../lib/contactService';

// Preview of a single-offer sales funnel page: a free Shopify store review as
// the lead magnet, one call to action, no site menu or footer. It lives at
// /funnel-preview, is noindex and kept out of the prerender list, sitemap and
// llms.txt. Amber notes mark details still to come from the owner; the banner
// can hide them. The form saves to contact_messages and emails like /contact.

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
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`fp-reveal ${inView ? 'fp-reveal-in' : ''} ${className}`}>
      {children}
    </div>
  );
};

const CountUp: React.FC<{ to: number; suffix?: string }> = ({ to, suffix = '' }) => {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setValue(to); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1300);
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, to]);
  return <span ref={ref}>{value}{suffix}</span>;
};

const scrollToForm = () => {
  document.getElementById('get-review')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => (document.getElementById('fp-store') as HTMLInputElement | null)?.focus({ preventScroll: true }), 600);
};

const CtaButton: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <button onClick={scrollToForm} className={`fp-btn group inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold text-slate-950 ${className}`}>
    {children}
    <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
  </button>
);

/* ---------- lead form ---------- */

const ReviewForm: React.FC = () => {
  const [store, setStore] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const captchaRef = useRef<ReCAPTCHA>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { alert('Please complete the reCAPTCHA'); return; }
    setStatus('sending');
    const data = {
      firstName: name.trim(),
      lastName: '',
      email: email.trim(),
      service: 'Free Shopify store review',
      message: `Store: ${store.trim()}\nBiggest problem: ${problem.trim() || 'Not given'}\n(Sent from the funnel preview page)`,
    };
    try {
      await submitContactMessage(data);
      try {
        await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'contact', data, recaptchaToken: token }),
        });
      } catch {
        // The lead is saved; a failed email shouldn't fail the form.
      }
      setStatus('done');
    } catch {
      setStatus('error');
      setToken(null);
      captchaRef.current?.reset();
    }
  };

  if (status === 'done') {
    return (
      <div className="rounded-3xl border border-emerald-400/30 bg-emerald-400/[0.07] p-8 text-center">
        <CheckCircle2 className="mx-auto mb-4 text-emerald-300" size={44} />
        <h3 className="text-2xl font-bold">Got it, thank you.</h3>
        <p className="mt-2 text-slate-300">We’ll look at your store and email your review to {email || 'you'}.</p>
      </div>
    );
  }

  const input = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400/60 focus:bg-white/[0.07]';

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="relative">
        <Link2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input id="fp-store" required value={store} onChange={(e) => setStore(e.target.value)} placeholder="Your store address, e.g. yourbrand.com" className={`${input} pl-11`} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" className={input} />
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className={input} />
      </div>
      <textarea value={problem} onChange={(e) => setProblem(e.target.value)} rows={2} placeholder="What bothers you most about your store? (optional)" className={`${input} resize-none`} />
      <div className="flex justify-center pt-1">
        <ReCAPTCHA ref={captchaRef} theme="dark" sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY} onChange={(t) => setToken(t)} />
      </div>
      <button type="submit" disabled={status === 'sending'} className="fp-btn group flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-semibold text-slate-950 disabled:opacity-60">
        {status === 'sending' ? <><Loader2 size={20} className="animate-spin" /> Sending</> : <>Get my free store review <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" /></>}
      </button>
      {status === 'error' && <p className="text-center text-sm text-rose-300">That didn’t go through. Please try again, or email us from the contact page.</p>}
      <p className="text-center text-xs text-slate-500">We only need your store’s public address. No login or staff access.</p>
    </form>
  );
};

/* ---------- content ---------- */

const pains = [
  { icon: Gauge, text: 'Pages load slowly, and shoppers leave before they see a product.' },
  { icon: Smartphone, text: 'The store looks fine on a laptop but clumsy on a phone.' },
  { icon: Puzzle, text: 'Apps keep piling up, each with its own monthly fee.' },
  { icon: ShoppingCart, text: 'People add to cart, then never finish checking out.' },
  { icon: Wrench, text: 'Every small change to the theme needs a developer.' },
];

const checks = [
  { icon: Gauge, title: 'Speed', text: 'What slows your key pages down, and which fixes matter most.' },
  { icon: Smartphone, title: 'Mobile', text: 'How your store feels on a phone, where most shoppers are.' },
  { icon: ShoppingCart, title: 'Product pages and cart', text: 'What stops a shopper from adding to cart and checking out.' },
  { icon: Puzzle, title: 'Apps and monthly costs', text: 'Apps you could drop, merge or replace with theme code.' },
  { icon: Sparkles, title: 'AI ideas', text: 'Where AI could help, such as review summaries on product pages.' },
];

const faqs = [
  { q: 'Is the review really free?', a: 'Yes. You get the review whether or not you work with us, and it’s yours to keep.' },
  { q: 'Who does the review?', a: 'A Shopify developer looks at your store by hand. AI tools may help with the checks, but a person writes what to fix.' },
  { q: 'What do you need from me?', a: 'Just your store’s public address and an email to send the review to. We never ask for your login.' },
  { q: 'What happens after the review?', a: 'You can fix things yourself with the list, or ask us for a fixed-price quote. There’s no pressure either way.' },
  { q: 'What kinds of stores do you help?', a: 'Shopify stores of any size. Most of our clients are brands in the US, and we build themes, apps and AI features for them.' },
];

/* ---------- page ---------- */

const FunnelPreview: React.FC = () => {
  const [showNotes, setShowNotes] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const form = document.getElementById('get-review');
      const past = window.scrollY > 700;
      const formVisible = form ? form.getBoundingClientRect().top < window.innerHeight && form.getBoundingClientRect().bottom > 0 : false;
      setShowBar(past && !formVisible);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <NotesContext.Provider value={showNotes}>
      <div className="min-h-screen bg-[#05070d] text-white">
        <SEO title="Free Shopify store review | wbify" description="Preview of the wbify Shopify funnel page. Not live." noindex />
        <style>{CSS}</style>

        <div className="relative z-40 flex flex-wrap items-center justify-center gap-3 bg-amber-400 px-4 py-2 text-center text-sm font-medium text-amber-950">
          <span>Preview of a sales funnel page. It isn’t live and search engines can’t see it.</span>
          <button onClick={() => setShowNotes((v) => !v)} className="rounded-full bg-amber-950 px-3 py-0.5 text-xs font-semibold text-amber-100 hover:bg-amber-900">
            {showNotes ? 'Hide notes' : 'Show notes'}
          </button>
        </div>

        {/* Minimal top bar: logo and one button, no menu */}
        <header className="relative z-30 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Link to="/" className="text-xl font-bold tracking-tight">wbify</Link>
          <button onClick={scrollToForm} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/10">
            Get my free review
          </button>
        </header>

        {/* ================= HERO + FORM ================= */}
        <section className="relative overflow-hidden">
          <div className="fp-aurora" aria-hidden />
          <div className="fp-grid absolute inset-0" aria-hidden />
          <div className="relative z-10 mx-auto grid max-w-6xl items-start gap-12 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
            <div className="space-y-7">
              <div className="fp-in inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm font-semibold text-emerald-300">
                <Sparkles size={15} /> Free Shopify store review
              </div>
              <h1 className="fp-in fp-d1 text-[2.5rem] font-bold leading-[1.07] tracking-tight sm:text-6xl">
                Your store gets visitors. <span className="fp-gradient-text">Let’s turn more of them into buyers.</span>
              </h1>
              <p className="fp-in fp-d2 max-w-xl text-lg leading-relaxed text-slate-400 sm:text-xl">
                Send us your store’s address. A Shopify developer will review it and send you a short video and a written list of what’s costing you sales, with the fixes that matter most first.
              </p>
              <ul className="fp-in fp-d3 space-y-3">
                {['Made by a person, not an automated scan', 'Speed, mobile, product pages, apps and AI ideas', 'Yours to keep, with no obligation to hire us'].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-slate-200"><Check size={18} className="text-emerald-400" /> {t}</li>
                ))}
              </ul>
              <div className="fp-in fp-d4 flex flex-col gap-2">
                <Note>are you happy to offer this free review, and how many can you do each week?</Note>
                <Note>how soon you’ll send each review (for example, within 3 working days).</Note>
              </div>
            </div>

            <div id="get-review" className="fp-in fp-d2 relative scroll-mt-6">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-emerald-500/25 via-cyan-400/10 to-violet-500/25 blur-2xl" aria-hidden />
              <div className="relative rounded-3xl border border-white/10 bg-[#0a0f1c]/90 p-6 shadow-2xl backdrop-blur sm:p-8">
                <h2 className="text-2xl font-bold">Get your free store review</h2>
                <p className="mb-6 mt-1 text-sm text-slate-400">It takes under a minute.</p>
                <ReviewForm />
              </div>
            </div>
          </div>

          {/* Proof strip */}
          <div className="relative z-10 border-y border-white/10 bg-white/[0.02]">
            <div className="mx-auto grid max-w-6xl grid-cols-3 gap-4 px-4 py-8 text-center sm:px-6">
              {[
                { to: 500, suffix: '+', label: 'Projects delivered' },
                { to: 98, suffix: '%', label: 'Client satisfaction' },
                { to: 15, suffix: '+', label: 'Years building for the web' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-3xl font-bold tabular-nums sm:text-4xl"><CountUp to={s.to} suffix={s.suffix} /></div>
                  <div className="mt-1 text-xs text-slate-400 sm:text-sm">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="pb-6 text-center"><Note>your Upwork profile link, so buyers can check these numbers.</Note></div>
          </div>
        </section>

        {/* ================= PROBLEM ================= */}
        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Sound familiar?</h2>
            <p className="mt-4 text-lg text-slate-400">Most stores lose sales to a handful of small problems that are easy to miss from the inside.</p>
          </Reveal>
          <div className="mx-auto grid max-w-4xl gap-3">
            {pains.map(({ icon: Icon, text }, n) => (
              <Reveal key={text} delay={n * 80}>
                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-rose-400/10 text-rose-300"><Icon size={20} /></div>
                  <p className="text-slate-200">{text}</p>
                  <AlertTriangle size={18} className="ml-auto hidden flex-shrink-0 text-rose-300/60 sm:block" />
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <p className="mb-6 text-xl font-semibold">The review shows you which of these your store has, and what to do about each one.</p>
            <CtaButton>Get my free store review</CtaButton>
          </Reveal>
        </section>

        {/* ================= WHAT'S IN THE REVIEW ================= */}
        <section className="relative overflow-hidden border-y border-white/10 py-24">
          <div className="fp-glow-bg absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal>
              <span className="text-sm font-semibold uppercase tracking-widest text-emerald-400">What you get</span>
              <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Five checks, one clear list.</h2>
              <div className="mt-10 space-y-6">
                {checks.map(({ icon: Icon, title, text }) => (
                  <div key={title} className="flex gap-4">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-300"><Icon size={20} /></div>
                    <div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-1 text-sm text-slate-400">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={150}>
              <div className="relative">
                <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-emerald-500/20 to-violet-500/20 blur-3xl" aria-hidden />
                <div className="relative rounded-3xl border border-white/10 bg-[#0a0f1c]/95 p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold"><ListChecks size={16} className="text-emerald-300" /> Store review: yourbrand.com</div>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-400">Example</span>
                  </div>
                  <div className="mb-5 flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900">
                    <div className="fp-pulse flex h-14 w-14 items-center justify-center rounded-full bg-white/10"><Video size={24} /></div>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      ['Fix first', 'Compress the large homepage banner images', 'bg-rose-400'],
                      ['Fix first', 'Show shipping times on the product page', 'bg-rose-400'],
                      ['Next', 'Replace two apps with theme sections', 'bg-amber-400'],
                      ['Idea', 'Add a short AI summary of reviews', 'bg-emerald-400'],
                    ].map(([tag, text, dot], n) => (
                      <div key={text} className="fp-slide flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm" style={{ animationDelay: `${n * 0.15}s` }}>
                        <span className={`h-2 w-2 rounded-full ${dot}`} />
                        <span className="text-slate-200">{text}</span>
                        <span className="ml-auto text-xs text-slate-500">{tag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <Reveal className="mb-14 text-center">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Three steps. No sales call needed.</h2>
          </Reveal>
          <div className="relative grid gap-8 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-emerald-400/0 via-emerald-400/60 to-emerald-400/0 md:block" aria-hidden />
            {[
              { title: 'Send your store link', text: 'Fill in the short form with your store’s address and email.' },
              { title: 'Get your review', text: 'A short video walkthrough and a written list, most important fixes first.' },
              { title: 'Fix it your way', text: 'Do it yourself with the list, or ask us for a fixed-price quote.' },
            ].map((s, n) => (
              <Reveal key={s.title} delay={n * 120}>
                <div className="relative text-center">
                  <div className="relative z-10 mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#0b1020] text-lg font-bold text-emerald-300 shadow-lg shadow-emerald-500/10">{n + 1}</div>
                  <h3 className="mb-2 text-xl font-bold">{s.title}</h3>
                  <p className="text-slate-400">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= PROOF: CASE STUDY ================= */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <Reveal>
            <div className="grid items-center gap-10 rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-12 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-medium text-emerald-300">Recent Shopify work</span>
                <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">Doomlings moved off Yotpo onto one custom app.</h2>
                <p className="mt-4 text-lg text-slate-400">
                  We built Reviews &amp; Rewards for this tabletop game brand: reviews with photos and video, a points-based loyalty program and AI review summaries made with the Claude API, all in one app, with no data lost in the move.
                </p>
                <Link to="/case-studies/reviews-rewards" className="mt-6 inline-flex items-center gap-2 font-semibold text-emerald-300 hover:gap-3">
                  Read the case study <ArrowRight size={18} />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[['Replaced', 'Yotpo'], ['Built with', 'Claude API'], ['Features', 'Reviews and loyalty'], ['Status', 'Live in production']].map(([k, v]) => (
                  <div key={k} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-xs uppercase tracking-wider text-slate-500">{k}</div>
                    <div className="mt-1 font-semibold">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          {showNotes && (
            <div className="mt-4"><Note>one more Shopify result with a number (for example, a faster store or more sales) would make this section much stronger.</Note></div>
          )}
        </section>

        <div className="bg-white text-slate-900">
          <Testimonials title="What our clients say" />
        </div>
        {showNotes && (
          <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
            <Note>client permission to show real names and photos on testimonials.</Note>
          </div>
        )}

        {/* ================= NEXT STEP OFFER ================= */}
        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-emerald-400">After the review</span>
            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Want us to fix it for you?</h2>
            <p className="mt-4 text-lg text-slate-400">If you’d rather not do it yourself, pick the level of help you need. Every quote is a fixed price.</p>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Wrench, name: 'Quick fixes', text: 'We fix the top items from your review.', note: 'a starting price for quick fixes.' },
              { icon: Sparkles, name: 'Store redesign', text: 'A custom theme built around your brand, with Sectionova sections included.', note: 'a starting price for a redesign.', featured: true },
              { icon: Bot, name: 'Apps and AI', text: 'Custom apps and AI features, like review summaries.', note: 'how you price custom work.' },
            ].map(({ icon: Icon, name, text, note, featured }, n) => (
              <Reveal key={name} delay={n * 100}>
                <div className={`h-full rounded-3xl p-[1px] ${featured ? 'fp-border' : 'bg-white/10'}`}>
                  <div className="flex h-full flex-col rounded-3xl bg-[#080c16] p-7">
                    <Icon className="mb-4 text-emerald-300" size={26} />
                    <h3 className="text-xl font-bold">{name}</h3>
                    <p className="mt-2 flex-1 text-slate-400">{text}</p>
                    <div className="mt-5 text-2xl font-bold text-slate-500">From $ —</div>
                    <Note className="mt-2">{note}</Note>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
          <Reveal><h2 className="mb-8 text-center text-4xl font-bold tracking-tight">Questions</h2></Reveal>
          <div className="space-y-3">
            {faqs.map((f, n) => (
              <div key={f.q} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                <button onClick={() => setOpenFaq(openFaq === n ? null : n)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
                  {f.q}
                  <ChevronDown size={18} className={`flex-shrink-0 text-slate-400 transition-transform ${openFaq === n ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-300 ${openFaq === n ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden"><p className="px-5 pb-5 text-slate-400">{f.a}</p></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="relative overflow-hidden border-t border-white/10 py-28">
          <div className="fp-aurora opacity-70" aria-hidden />
          <div className="relative z-10 mx-auto max-w-3xl px-4 text-center">
            <Reveal>
              <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">Find out what’s <span className="fp-gradient-text">holding your store back.</span></h2>
              <p className="mx-auto mt-5 max-w-xl text-xl text-slate-400">It’s free, it takes a minute to ask, and the review is yours to keep.</p>
              <CtaButton className="mt-10 px-10 py-5 text-lg">Get my free store review</CtaButton>
            </Reveal>
          </div>
        </section>

        <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} wbify · <Link to="/privacy-policy" className="hover:text-white">Privacy policy</Link>
        </footer>

        {/* Sticky call to action once the hero form is out of view */}
        <div className={`fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#05070d]/90 px-4 py-3 backdrop-blur transition-transform duration-300 ${showBar ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <span className="hidden text-sm text-slate-300 sm:block">Free Shopify store review, made by a person.</span>
            <button onClick={scrollToForm} className="fp-btn w-full rounded-full px-6 py-3 font-semibold text-slate-950 sm:w-auto">Get my free review</button>
          </div>
        </div>
      </div>
    </NotesContext.Provider>
  );
};

/* ---------- page-only styles ---------- */

const CSS = `
.fp-gradient-text{background:linear-gradient(90deg,#34d399,#22d3ee 45%,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;background-size:200% auto;animation:fp-shine 6s linear infinite}
@keyframes fp-shine{to{background-position:200% center}}
.fp-aurora{position:absolute;inset:-20%;pointer-events:none;background:
  radial-gradient(40% 35% at 15% 30%,rgba(16,185,129,.26),transparent 70%),
  radial-gradient(35% 30% at 85% 25%,rgba(139,92,246,.22),transparent 70%),
  radial-gradient(40% 35% at 55% 85%,rgba(34,211,238,.16),transparent 70%);
  filter:blur(20px);animation:fp-drift 18s ease-in-out infinite alternate}
@keyframes fp-drift{0%{transform:translate3d(0,0,0) rotate(0)}50%{transform:translate3d(3%,-2%,0) rotate(6deg)}100%{transform:translate3d(-3%,2%,0) rotate(-4deg)}}
.fp-grid{pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px;
  -webkit-mask-image:radial-gradient(ellipse 70% 60% at 40% 35%,#000 40%,transparent 100%);mask-image:radial-gradient(ellipse 70% 60% at 40% 35%,#000 40%,transparent 100%)}
.fp-glow-bg{pointer-events:none;background:radial-gradient(60% 60% at 85% 50%,rgba(16,185,129,.10),transparent 70%),radial-gradient(50% 50% at 10% 80%,rgba(139,92,246,.10),transparent 70%)}
.fp-btn{background:linear-gradient(90deg,#34d399,#22d3ee);box-shadow:0 10px 40px -10px rgba(52,211,153,.6);transition:transform .2s,box-shadow .2s}
.fp-btn:hover{transform:translateY(-2px);box-shadow:0 18px 50px -12px rgba(52,211,153,.8)}
.fp-border{background:conic-gradient(from var(--fp-a,0deg),#34d399,#22d3ee,#a78bfa,#34d399);animation:fp-rot 6s linear infinite}
@property --fp-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes fp-rot{to{--fp-a:360deg}}
.fp-pulse{animation:fp-pulse 2.4s ease-in-out infinite}
@keyframes fp-pulse{0%,100%{box-shadow:0 0 0 0 rgba(52,211,153,.35)}50%{box-shadow:0 0 0 16px rgba(52,211,153,0)}}
.fp-slide{animation:fp-slide .7s ease-out both}
@keyframes fp-slide{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:none}}
.fp-in{animation:fp-in .8s cubic-bezier(.2,.7,.2,1) both}
.fp-d1{animation-delay:.08s}.fp-d2{animation-delay:.16s}.fp-d3{animation-delay:.24s}.fp-d4{animation-delay:.32s}
@keyframes fp-in{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.fp-reveal{opacity:0;transform:translateY(28px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}
.fp-reveal-in{opacity:1;transform:none}
@media (prefers-reduced-motion: reduce){
  .fp-gradient-text,.fp-aurora,.fp-border,.fp-pulse,.fp-slide,.fp-in{animation:none!important}
  .fp-reveal{opacity:1;transform:none;transition:none}
}
`;

export default FunnelPreview;
