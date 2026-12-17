import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import {
  ArrowRight, Bot, Calculator, CheckCircle2, Gauge, Loader2, MessageSquareQuote, Plus,
  RotateCcw, Send, Sparkles, ThumbsUp, Trash2, TriangleAlert, User, X,
} from 'lucide-react';
import SEO from '../components/SEO';
import { submitContactMessage } from '../lib/contactService';

// Preview of a one-section page built around an AI project assistant (Claude,
// through /api/assistant) with three small tools beside it: a store speed
// check (Google PageSpeed Insights), an app cost calculator and a review
// summary demo. Lives at /ai-preview, noindex, not prerendered, not in the
// sitemap or llms.txt. Amber notes mark what still needs the owner.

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

type Turn = { role: 'user' | 'assistant'; content: string };

const SERVICE_LABELS: Record<string, string> = {
  '/shopify': 'Shopify themes, apps and store work',
  '/ai-services': 'AI and automation',
  '/wordpress': 'WordPress sites',
  '/web-dev': 'Custom web apps',
  '/graphics': 'Graphic design',
  '/video-animation': 'Video and animation',
  '/case-studies/reviews-rewards': 'AI review summaries (case study)',
  '/contact': 'Talk to the team',
};

const STARTERS = ['I need a new Shopify store', 'My store is slow', 'I want a Shopify app', 'Add AI to my store', 'Something else'];
const GREETING = 'Hi, I’m the wbify assistant. Tell me what you’re working on, and I’ll point you to the right help. What brings you here?';
const MAX_TURNS = 16;

/* ---------- send to team ---------- */

const SendToTeam: React.FC<{ summary: string; transcript: Turn[]; onClose: () => void }> = ({ summary, transcript, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const captchaRef = useRef<ReCAPTCHA>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { alert('Please complete the reCAPTCHA'); return; }
    setStatus('sending');
    const chat = transcript
      .map((t) => `${t.role === 'user' ? 'Visitor' : 'Assistant'}: ${t.content}`)
      .join('\n')
      .slice(-3500);
    const data = {
      firstName: name.trim(),
      lastName: '',
      email: email.trim(),
      service: 'AI assistant enquiry',
      message: `${summary ? `Summary: ${summary}\n\n` : ''}Chat:\n${chat}\n\n(Sent from the AI assistant preview page)`,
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
        // The enquiry is saved; a failed email shouldn't fail the form.
      }
      setStatus('done');
    } catch {
      setStatus('error');
      setToken(null);
      captchaRef.current?.reset();
    }
  };

  const input = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400/60';

  if (status === 'done') {
    return (
      <div className="ai-pop rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.07] p-5 text-center">
        <CheckCircle2 className="mx-auto mb-2 text-emerald-300" size={32} />
        <p className="font-semibold">Sent. Thank you, {name.trim() || 'friend'}.</p>
        <p className="mt-1 text-sm text-slate-300">The wbify team will reply to {email}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="ai-pop space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">Send this chat to the wbify team</p>
          <p className="text-xs text-slate-400">A person reads it and replies by email with next steps.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"><X size={16} /></button>
      </div>
      {summary && <p className="rounded-xl bg-white/5 p-3 text-sm text-slate-300"><span className="font-semibold text-white">Summary: </span>{summary}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" className={input} />
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className={input} />
      </div>
      <div className="flex justify-center">
        <ReCAPTCHA ref={captchaRef} theme="dark" size="compact" sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY} onChange={(t) => setToken(t)} />
      </div>
      <button type="submit" disabled={status === 'sending'} className="ai-btn flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold text-slate-950 disabled:opacity-60">
        {status === 'sending' ? <><Loader2 size={18} className="animate-spin" /> Sending</> : <>Send to the team <ArrowRight size={18} /></>}
      </button>
      {status === 'error' && <p className="text-center text-sm text-rose-300">That didn’t go through. Please try again, or use the contact page.</p>}
    </form>
  );
};

/* ---------- the assistant ---------- */

const Assistant: React.FC<{ pending: string | null; onPendingUsed: () => void }> = ({ pending, onPendingUsed }) => {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chips, setChips] = useState<string[]>(STARTERS);
  const [service, setService] = useState('');
  const [summary, setSummary] = useState('');
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState('');
  const [showSend, setShowSend] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const full = turns.length >= MAX_TURNS - 1;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [turns, loading, showSend]);

  const ask = async (text: string) => {
    const msg = text.trim().slice(0, 1200);
    if (!msg || loading || full) return;
    const next: Turn[] = [...turns, { role: 'user', content: msg }];
    setTurns(next);
    setInput('');
    setChips([]);
    setError('');

    if (offline) { setShowSend(true); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'chat', messages: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503 && data.code === 'not_configured') {
        setOffline(true);
        setTurns([...next, { role: 'assistant', content: 'I’m not switched on yet, sorry. You can still send your message to the wbify team below, and a person will reply.' }]);
        setShowSend(true);
        return;
      }
      if (!res.ok || typeof data.reply !== 'string') {
        // Roll back the visitor's message so they can resend it.
        setTurns(turns);
        setInput(msg);
        setError(data.message || 'The assistant couldn’t answer just now. Please try again.');
        return;
      }
      setTurns([...next, { role: 'assistant', content: data.reply }]);
      setChips(Array.isArray(data.quick_replies) ? data.quick_replies.slice(0, 4) : []);
      if (data.service && SERVICE_LABELS[data.service]) setService(data.service);
      if (data.summary) setSummary(data.summary);
    } catch {
      setTurns(turns);
      setInput(msg);
      setError('No connection. Please try again.');
    } finally {
      setLoading(false);
      inputRef.current?.focus({ preventScroll: true });
    }
  };

  // A tool on the page can hand the assistant a question.
  useEffect(() => {
    if (pending) { onPendingUsed(); ask(pending); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const reset = () => {
    setTurns([]); setChips(STARTERS); setService(''); setSummary(''); setError(''); setShowSend(false); setInput('');
  };

  return (
    <div className="relative flex h-[640px] max-h-[82vh] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0a0f1c]/90 shadow-2xl backdrop-blur">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="ai-orb relative grid h-10 w-10 place-items-center rounded-full"><Bot size={20} className="text-slate-950" /></div>
          <div>
            <p className="font-semibold leading-tight">wbify assistant</p>
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <span className={`h-1.5 w-1.5 rounded-full ${offline ? 'bg-amber-400' : 'bg-emerald-400 ai-live'}`} />
              {offline ? 'Not switched on yet' : 'AI, powered by Claude'}
            </p>
          </div>
        </div>
        {turns.length > 0 && (
          <button onClick={reset} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-400 transition hover:bg-white/10 hover:text-white">
            <RotateCcw size={14} /> New chat
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
        <Bubble role="assistant" text={GREETING} />
        {turns.map((t, i) => <Bubble key={i} role={t.role} text={t.content} />)}
        {loading && (
          <div className="flex items-center gap-2 pl-11 text-slate-400">
            <span className="ai-dot" /><span className="ai-dot" style={{ animationDelay: '.15s' }} /><span className="ai-dot" style={{ animationDelay: '.3s' }} />
          </div>
        )}

        {service && !loading && (
          <Link to={service} className="ai-pop ml-11 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.07] p-3 text-sm transition hover:bg-emerald-400/[0.12]">
            <span><span className="block text-xs text-emerald-300">Best fit</span><span className="font-semibold">{SERVICE_LABELS[service]}</span></span>
            <ArrowRight size={16} className="text-emerald-300" />
          </Link>
        )}

        {showSend && <SendToTeam summary={summary} transcript={turns} onClose={() => setShowSend(false)} />}
        {full && !showSend && (
          <p className="text-center text-xs text-slate-400">This chat is at its limit. Send it to the team, or start a new chat.</p>
        )}
      </div>

      <div className="border-t border-white/10 px-4 pb-4 pt-3">
        {chips.length > 0 && !loading && (
          <div className="mb-3 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button key={c} onClick={() => ask(c)} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 transition hover:border-emerald-400/50 hover:bg-emerald-400/10">
                {c}
              </button>
            ))}
          </div>
        )}
        {(summary || turns.length >= 4) && !showSend && (
          <button onClick={() => setShowSend(true)} className="ai-btn mb-3 flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-950">
            <Send size={16} /> Send this to the wbify team
          </button>
        )}
        {error && <p className="mb-2 text-xs text-rose-300">{error}</p>}
        <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input); } }}
            rows={1}
            maxLength={1200}
            disabled={full}
            placeholder={full ? 'Chat limit reached' : 'Type your answer…'}
            className="max-h-32 min-h-[46px] flex-1 resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400/60"
          />
          <button type="submit" disabled={loading || !input.trim() || full} aria-label="Send" className="ai-btn grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full text-slate-950 disabled:opacity-40">
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-slate-500">AI can make mistakes. A person confirms every quote. Please don’t share passwords here.</p>
      </div>
    </div>
  );
};

const Bubble: React.FC<{ role: 'user' | 'assistant'; text: string }> = ({ role, text }) => (
  <div className={`ai-pop flex items-end gap-2.5 ${role === 'user' ? 'flex-row-reverse' : ''}`}>
    <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${role === 'user' ? 'bg-white/10' : 'bg-emerald-400/15 text-emerald-300'}`}>
      {role === 'user' ? <User size={15} /> : <Sparkles size={15} />}
    </div>
    <div className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${role === 'user' ? 'rounded-br-md bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950' : 'rounded-bl-md bg-white/[0.06] text-slate-100'}`}>
      {text}
    </div>
  </div>
);

/* ---------- tool: speed check ---------- */

type SpeedResult = { score: number; metrics: { label: string; value: string }[]; url: string };

const SpeedCheck: React.FC<{ onAsk: (q: string) => void }> = ({ onAsk }) => {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<SpeedResult | null>(null);
  const [error, setError] = useState('');

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    let target = url.trim();
    if (!target) return;
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    try { new URL(target); } catch { setError('That doesn’t look like a web address.'); setStatus('error'); return; }
    setStatus('running'); setError(''); setResult(null);
    try {
      const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(target)}&strategy=mobile&category=performance`;
      const res = await fetch(api);
      const data = await res.json();
      if (!res.ok || !data.lighthouseResult) {
        throw new Error(res.status === 429 ? 'Google’s speed test is busy. Please try again in a minute.' : 'Google couldn’t test that page. Check the address and try again.');
      }
      const lh = data.lighthouseResult;
      const pick = (id: string, label: string) => ({ label, value: lh.audits?.[id]?.displayValue || '—' });
      setResult({
        score: Math.round((lh.categories?.performance?.score ?? 0) * 100),
        url: target,
        metrics: [
          pick('largest-contentful-paint', 'Main content shows'),
          pick('total-blocking-time', 'Page busy time'),
          pick('cumulative-layout-shift', 'Layout jumps'),
          pick('speed-index', 'Speed index'),
        ],
      });
      setStatus('done');
    } catch (err: any) {
      setError(err?.message || 'The speed test didn’t finish. Please try again.');
      setStatus('error');
    }
  };

  const tone = !result ? '' : result.score >= 90 ? '#34d399' : result.score >= 50 ? '#fbbf24' : '#fb7185';

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-400">See how fast your store loads on a phone, using Google’s own test.</p>
      <form onSubmit={run} className="flex gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourstore.com" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/60" />
        <button disabled={status === 'running'} className="ai-btn flex items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-950 disabled:opacity-60">
          {status === 'running' ? <Loader2 size={16} className="animate-spin" /> : <Gauge size={16} />} Test
        </button>
      </form>
      {status === 'running' && <p className="text-xs text-slate-400">Running Google’s test. This usually takes 15 to 30 seconds.</p>}
      {status === 'error' && <p className="text-sm text-rose-300">{error}</p>}
      {result && (
        <div className="ai-pop space-y-4">
          <div className="flex items-center gap-5">
            <div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${tone} ${result.score * 3.6}deg, rgba(255,255,255,.08) 0)` }}>
              <div className="grid h-[78px] w-[78px] place-items-center rounded-full bg-[#0a0f1c]">
                <span className="text-3xl font-bold" style={{ color: tone }}>{result.score}</span>
              </div>
            </div>
            <div>
              <p className="font-semibold">Mobile speed score</p>
              <p className="text-xs text-slate-400">{result.score >= 90 ? 'Fast. Nice work.' : result.score >= 50 ? 'Room to improve.' : 'Slow on phones. This can cost sales.'} Scores vary a little between runs.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {result.metrics.map((m) => (
              <div key={m.label} className="rounded-xl bg-white/5 p-3"><p className="text-xs text-slate-400">{m.label}</p><p className="font-semibold">{m.value}</p></div>
            ))}
          </div>
          <button onClick={() => onAsk(`My store (${result.url}) scored ${result.score} out of 100 on Google's mobile speed test. How could you help?`)} className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/40 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/10">
            Ask the assistant about this <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------- tool: app costs ---------- */

type AppRow = { id: number; name: string; fee: string };

const AppCosts: React.FC<{ onAsk: (q: string) => void }> = ({ onAsk }) => {
  const [rows, setRows] = useState<AppRow[]>([{ id: 1, name: '', fee: '' }, { id: 2, name: '', fee: '' }, { id: 3, name: '', fee: '' }]);
  const monthly = useMemo(() => rows.reduce((sum, r) => sum + (parseFloat(r.fee) || 0), 0), [rows]);
  const used = rows.filter((r) => parseFloat(r.fee) > 0).length;
  const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const update = (id: number, patch: Partial<AppRow>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-400">Add the Shopify apps you pay for each month and see what they cost you over time.</p>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={r.id} className="flex gap-2">
            <input value={r.name} onChange={(e) => update(r.id, { name: e.target.value })} placeholder={`App ${i + 1} name`} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/60" />
            <div className="relative w-28">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">$</span>
              <input inputMode="decimal" value={r.fee} onChange={(e) => update(r.id, { fee: e.target.value.replace(/[^0-9.]/g, '') })} placeholder="/ month" className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-7 pr-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/60" />
            </div>
            <button onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} disabled={rows.length === 1} aria-label="Remove app" className="grid w-9 place-items-center rounded-xl text-slate-500 hover:bg-white/10 hover:text-white disabled:opacity-30"><Trash2 size={15} /></button>
          </div>
        ))}
        {rows.length < 12 && (
          <button onClick={() => setRows((rs) => [...rs, { id: Date.now(), name: '', fee: '' }])} className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200"><Plus size={14} /> Add an app</button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Per month', monthly], ['Per year', monthly * 12], ['Over 3 years', monthly * 36]].map(([label, value]) => (
          <div key={label as string} className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-slate-400">{label}</p>
            <p className="text-lg font-bold">{money(value as number)}</p>
          </div>
        ))}
      </div>
      {monthly > 0 && (
        <button onClick={() => onAsk(`I pay about ${money(monthly)} a month for ${used} Shopify app${used === 1 ? '' : 's'}${rows.some((r) => r.name.trim()) ? ` (${rows.filter((r) => r.name.trim()).map((r) => r.name.trim()).join(', ')})` : ''}. Could any of them be replaced with theme code or a custom app?`)} className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/40 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/10">
          Ask which apps could be replaced <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
};

/* ---------- tool: review summary demo ---------- */

const SAMPLE_REVIEWS = `Love this hoodie, super soft and the colour is exactly like the photos.
Great quality but it runs a bit small, I'd size up.
Shipping took longer than I expected, but the hoodie itself is perfect.
Warm, cosy and it held up well after washing. Buying another one.
Nice fit and fabric. Sleeves are a little long for me.`;

type ReviewResult = { summary: string; loved: string[]; watch_out: string[] };

const ReviewDemo: React.FC = () => {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState('');

  const run = async () => {
    if (!text.trim()) return;
    setStatus('running'); setError('');
    try {
      const res = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'reviews', text }) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) throw new Error('The AI isn’t switched on yet, so this demo can’t run.');
      if (!res.ok || typeof data.summary !== 'string') throw new Error(data.message || 'That didn’t work. Please try again.');
      setResult(data); setStatus('done');
    } catch (err: any) {
      setError(err?.message || 'That didn’t work. Please try again.'); setStatus('error');
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-400">Paste a few product reviews and see the short summary AI can show above them on a product page. This is the feature wbify built for the Reviews &amp; Rewards app.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={6000} rows={5} placeholder="Paste reviews here, one per line" className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/60" />
      <div className="flex flex-wrap gap-2">
        <button onClick={run} disabled={status === 'running' || !text.trim()} className="ai-btn flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50">
          {status === 'running' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} Summarise
        </button>
        <button onClick={() => setText(SAMPLE_REVIEWS)} className="rounded-full border border-white/15 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10">Use example text</button>
      </div>
      <p className="text-[11px] text-slate-500">The example text is made up for this demo. It isn’t from real customers.</p>
      {status === 'error' && <p className="text-sm text-rose-300">{error}</p>}
      {result && status === 'done' && (
        <div className="ai-pop rounded-2xl border border-white/10 bg-white p-4 text-slate-900">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-600"><Sparkles size={13} /> Customers say</p>
          <p className="text-sm leading-relaxed">{result.summary}</p>
          {(result.loved.length > 0 || result.watch_out.length > 0) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {result.loved.map((t) => <span key={t} className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700"><ThumbsUp size={11} /> {t}</span>)}
              {result.watch_out.map((t) => <span key={t} className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700"><TriangleAlert size={11} /> {t}</span>)}
            </div>
          )}
          <p className="mt-3 text-[11px] text-slate-500">Made by AI from the text above.</p>
        </div>
      )}
    </div>
  );
};

/* ---------- page ---------- */

const TOOLS = [
  { id: 'speed', label: 'Speed check', icon: Gauge },
  { id: 'apps', label: 'App costs', icon: Calculator },
  { id: 'reviews', label: 'Review summary', icon: MessageSquareQuote },
] as const;

const AiPreview: React.FC = () => {
  const [showNotes, setShowNotes] = useState(true);
  const [tool, setTool] = useState<(typeof TOOLS)[number]['id']>('speed');
  const [pending, setPending] = useState<string | null>(null);

  const askAssistant = (q: string) => {
    setPending(q);
    document.getElementById('ai-assistant')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <NotesContext.Provider value={showNotes}>
      <div className="flex min-h-screen flex-col bg-[#05070d] text-white">
        <SEO title="Tell us what you need | wbify" description="Preview of the wbify AI assistant page. Not live." noindex />
        <style>{CSS}</style>

        <div className="relative z-40 flex flex-wrap items-center justify-center gap-3 bg-amber-400 px-4 py-2 text-center text-sm font-medium text-amber-950">
          <span>Preview of an AI assistant page. It isn’t live and search engines can’t see it.</span>
          <button onClick={() => setShowNotes((v) => !v)} className="rounded-full bg-amber-950 px-3 py-0.5 text-xs font-semibold text-amber-100 hover:bg-amber-900">
            {showNotes ? 'Hide notes' : 'Show notes'}
          </button>
        </div>

        <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Link to="/" className="text-xl font-bold tracking-tight">wbify</Link>
          <Link to="/contact" className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/10">Talk to a person</Link>
        </header>

        <section className="relative flex-1 overflow-hidden">
          <div className="ai-aurora" aria-hidden />
          <div className="ai-grid absolute inset-0" aria-hidden />
          <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-6 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-10">
            <div id="ai-assistant" className="ai-in order-2 lg:order-1">
              <div className="relative">
                <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-emerald-500/25 via-cyan-400/10 to-violet-500/25 blur-2xl" aria-hidden />
                <Assistant pending={pending} onPendingUsed={() => setPending(null)} />
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <Note>add your Anthropic API key in Vercel to switch the assistant on. Until then it offers the send-to-team form.</Note>
                <Note>check the facts the assistant may share (services, 500+, 98%, 15+ years, the Reviews &amp; Rewards example).</Note>
              </div>
            </div>

            <div className="order-1 space-y-7 lg:order-2">
              <div className="ai-in inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm font-semibold text-emerald-300">
                <Sparkles size={15} /> AI project assistant
              </div>
              <h1 className="ai-in ai-d1 text-[2.4rem] font-bold leading-[1.07] tracking-tight sm:text-5xl">
                Tell us what you need. <span className="ai-gradient-text">Get pointed the right way in a minute.</span>
              </h1>
              <p className="ai-in ai-d2 max-w-xl text-lg leading-relaxed text-slate-400">
                Chat with our AI assistant about your store or website. It asks a few questions, suggests the best fit, and lets you send the summary to our team for a fixed quote.
              </p>

              <div className="ai-in ai-d3 rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
                <div className="mb-5 flex gap-1 rounded-full bg-white/5 p-1" role="tablist">
                  {TOOLS.map((t) => (
                    <button key={t.id} role="tab" aria-selected={tool === t.id} onClick={() => setTool(t.id)} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-semibold transition sm:text-sm ${tool === t.id ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'}`}>
                      <t.icon size={15} /> {t.label}
                    </button>
                  ))}
                </div>
                {tool === 'speed' && <SpeedCheck onAsk={askAssistant} />}
                {tool === 'apps' && <AppCosts onAsk={askAssistant} />}
                {tool === 'reviews' && <ReviewDemo />}
              </div>

              <p className="ai-in ai-d4 text-sm text-slate-500">500+ projects · 98% client satisfaction · 15+ years building for the web</p>
            </div>
          </div>
        </section>

        <footer className="border-t border-white/10 py-6 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} wbify · <Link to="/privacy-policy" className="hover:text-white">Privacy policy</Link>
        </footer>
      </div>
    </NotesContext.Provider>
  );
};

export default AiPreview;

const CSS = `
.ai-gradient-text{background:linear-gradient(90deg,#34d399,#22d3ee 45%,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent;background-size:200% auto;animation:ai-shine 6s linear infinite}
@keyframes ai-shine{to{background-position:200% center}}
.ai-aurora{position:absolute;inset:-20%;pointer-events:none;background:
  radial-gradient(40% 35% at 20% 40%,rgba(16,185,129,.24),transparent 70%),
  radial-gradient(35% 30% at 85% 20%,rgba(139,92,246,.22),transparent 70%),
  radial-gradient(40% 35% at 60% 90%,rgba(34,211,238,.15),transparent 70%);
  filter:blur(20px);animation:ai-drift 18s ease-in-out infinite alternate}
@keyframes ai-drift{0%{transform:translate3d(0,0,0) rotate(0)}50%{transform:translate3d(3%,-2%,0) rotate(6deg)}100%{transform:translate3d(-3%,2%,0) rotate(-4deg)}}
.ai-grid{pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px;
  -webkit-mask-image:radial-gradient(ellipse 70% 60% at 45% 35%,#000 40%,transparent 100%);mask-image:radial-gradient(ellipse 70% 60% at 45% 35%,#000 40%,transparent 100%)}
.ai-btn{background:linear-gradient(90deg,#34d399,#22d3ee);box-shadow:0 10px 40px -12px rgba(52,211,153,.6);transition:transform .2s,box-shadow .2s}
.ai-btn:not(:disabled):hover{transform:translateY(-1px);box-shadow:0 16px 46px -12px rgba(52,211,153,.8)}
.ai-orb{background:conic-gradient(from var(--ai-a,0deg),#34d399,#22d3ee,#a78bfa,#34d399);animation:ai-rot 5s linear infinite}
.ai-orb::after{content:'';position:absolute;inset:-6px;border-radius:9999px;background:inherit;filter:blur(10px);opacity:.5;z-index:-1}
@property --ai-a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes ai-rot{to{--ai-a:360deg}}
.ai-live{animation:ai-live 2s ease-in-out infinite}
@keyframes ai-live{0%,100%{box-shadow:0 0 0 0 rgba(52,211,153,.5)}50%{box-shadow:0 0 0 5px rgba(52,211,153,0)}}
.ai-dot{width:7px;height:7px;border-radius:9999px;background:#94a3b8;animation:ai-bounce 1s ease-in-out infinite}
@keyframes ai-bounce{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-5px);opacity:1}}
.ai-pop{animation:ai-pop .35s cubic-bezier(.2,.7,.2,1) both}
@keyframes ai-pop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
.ai-in{animation:ai-in .8s cubic-bezier(.2,.7,.2,1) both}
.ai-d1{animation-delay:.08s}.ai-d2{animation-delay:.16s}.ai-d3{animation-delay:.24s}.ai-d4{animation-delay:.32s}
@keyframes ai-in{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){
  .ai-gradient-text,.ai-aurora,.ai-orb,.ai-live,.ai-dot,.ai-pop,.ai-in{animation:none!important}
}
`;
