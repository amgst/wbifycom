import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CheckCircle, Code, LayoutTemplate, Puzzle, RefreshCw, ShoppingBag,
  Sparkles, Wrench, PenTool, Film, Globe, FlaskConical,
} from 'lucide-react';
import SEO from '../components/SEO';
import Testimonials from '../components/Testimonials';
import ProcessTimeline from '../components/ProcessTimeline';

// Preview of the proposed Shopify-first homepage (from the "Plan to grow
// Wbify" doc). It lives at /home-preview, is noindex, is kept out of the
// prerender list, sitemap and llms.txt, and does not replace "/" until the
// owner approves it. Amber "Needs your input" boxes mark details still to
// come from the owner; nothing in them is meant to go live as written.

const NeedsInput: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900 ${className}`}>
    <span className="font-semibold">Needs your input: </span>{children}
  </div>
);

const offers = [
  {
    icon: LayoutTemplate,
    title: 'Shopify themes',
    text: 'Custom theme design and development, or an existing theme reshaped around your brand and products.',
  },
  {
    icon: Puzzle,
    title: 'Shopify apps',
    text: 'Custom apps and integrations for the things your store needs and the app store can’t do well.',
  },
  {
    icon: ShoppingBag,
    title: 'Store builds and migrations',
    text: 'New stores set up and ready to sell, and moves to Shopify from other platforms.',
  },
];

const packages = [
  {
    name: 'Launch',
    tagline: 'Get selling fast',
    points: ['Theme-based store, set up and ready to sell', 'Products, payments and shipping set up', 'Fixed scope and a fixed price'],
    cta: 'Start a Launch store',
  },
  {
    name: 'Growth',
    tagline: 'A store built around your brand',
    points: ['Custom-designed store', 'Ready-made Sectionova sections', 'Speed and SEO work, plus app setup'],
    cta: 'Start a Growth store',
    featured: true,
  },
  {
    name: 'Custom',
    tagline: 'Apps and integrations',
    points: ['Custom Shopify apps and integrations', 'Scoped on a paid discovery call', 'Quote agreed before work starts'],
    cta: 'Book a discovery call',
  },
];

const carePlan = ['Theme and app updates', 'Small changes each month', 'Speed checks', 'A monthly report'];

const addOns = [
  { icon: Globe, title: 'WordPress', path: '/wordpress' },
  { icon: Code, title: 'Custom web development', path: '/web-dev' },
  { icon: PenTool, title: 'Branding and graphics', path: '/graphics' },
  { icon: Film, title: 'Video and animation', path: '/video-animation' },
];

const HomePreview: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <SEO
        title="Homepage preview | wbify"
        description="Preview of the proposed wbify homepage. Not live."
        noindex
      />

      {/* Preview notice, shown only on this page */}
      <div className="bg-amber-400 text-amber-950 text-center text-sm font-medium px-4 py-2">
        Preview of the new homepage. It isn’t live and search engines can’t see it. Amber boxes mark details still needed.
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute -top-40 -right-40 w-[36rem] h-[36rem] bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-[28rem] h-[28rem] bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 lg:pt-28 lg:pb-32 relative z-10">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div className="space-y-8 animate-fade-in-up">
              <span className="inline-flex items-center gap-2 py-1 px-3 rounded-full bg-emerald-500/15 text-emerald-300 text-sm font-semibold">
                <ShoppingBag size={16} /> Shopify studio for US brands
              </span>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                Shopify stores that sell, <span className="text-emerald-400">built and cared for by one team.</span>
              </h1>
              <p className="text-xl text-slate-300 leading-relaxed max-w-xl">
                Custom Shopify themes, apps and store builds for small and mid-size brands. One team designs it, builds it and looks after it once it’s live.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/start-project" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 text-slate-950 rounded-full font-bold hover:bg-emerald-400 transition-all shadow-lg">
                  Start your Shopify project <ArrowRight size={18} />
                </Link>
                <a href="#packages" className="inline-flex items-center justify-center px-8 py-4 border border-white/20 rounded-full font-medium hover:bg-white/10 transition-all">
                  See packages
                </a>
              </div>
              <dl className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
                {[
                  ['500+', 'Projects delivered'],
                  ['98%', 'Client satisfaction'],
                  ['15+', 'Years building for the web'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="text-3xl font-bold text-white">{value}</dt>
                    <dd className="text-sm text-slate-400 mt-1">{label}</dd>
                  </div>
                ))}
              </dl>
              <NeedsInput className="max-w-lg">
                your Upwork profile link, so buyers can check these numbers and your job history.
              </NeedsInput>
            </div>

            <div className="relative animate-fade-in-up delay-100">
              <img
                src="/shopify.png"
                alt="A Shopify store admin"
                className="rounded-2xl shadow-2xl border border-white/10 w-full h-auto"
              />
              <div className="absolute -bottom-6 -left-6 bg-white text-slate-900 p-4 rounded-xl shadow-xl hidden md:flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Specialists in</p>
                  <p className="font-bold">Shopify themes and apps</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide text-sm">What we do</span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-4">Shopify, and only Shopify, at the center.</h2>
            <p className="text-lg text-gray-500">Everything we build for stores is on Shopify, so you get a team that knows the platform inside out.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {offers.map(({ icon: Icon, title, text }) => (
              <div key={title} className="p-8 rounded-2xl border border-gray-100 hover:shadow-xl hover:border-transparent transition-all bg-white">
                <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center mb-6">
                  <Icon className="text-emerald-600" size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-gray-500">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/shopify" className="inline-flex items-center gap-2 text-emerald-700 font-semibold hover:text-emerald-800">
              More about our Shopify work <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="py-24 bg-slate-50 border-y border-gray-100 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide text-sm">Packages</span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-4">Pick a package, not an estimate.</h2>
            <p className="text-lg text-gray-500">Clear scope and a clear price, so you know what you get before we start.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.name}
                className={`relative flex flex-col p-8 rounded-2xl bg-white ${pkg.featured ? 'border-2 border-emerald-500 shadow-xl' : 'border border-gray-200'}`}
              >
                {pkg.featured && (
                  <span className="absolute -top-3 left-8 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-bold">Recommended</span>
                )}
                <h3 className="text-2xl font-bold text-slate-900">{pkg.name}</h3>
                <p className="text-gray-500 mt-1">{pkg.tagline}</p>
                <NeedsInput className="mt-6">{pkg.name === 'Custom' ? 'the discovery call price.' : 'the fixed price for this package.'}</NeedsInput>
                <ul className="space-y-3 mt-6 mb-8 flex-1">
                  {pkg.points.map((point) => (
                    <li key={point} className="flex gap-3 text-slate-700">
                      <CheckCircle size={20} className="text-emerald-600 flex-shrink-0 mt-0.5" /> {point}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/start-project"
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${pkg.featured ? 'bg-slate-900 text-white hover:bg-slate-800' : 'border border-gray-300 text-slate-900 hover:bg-gray-50'}`}
                >
                  {pkg.cta} <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>

          {/* Care plan */}
          <div className="mt-8 rounded-2xl bg-slate-900 text-white p-8 md:p-10 grid md:grid-cols-[1fr_auto] gap-8 items-center">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <RefreshCw className="text-emerald-400" size={24} />
                <h3 className="text-2xl font-bold">Care plan</h3>
              </div>
              <p className="text-slate-300 mb-5">A monthly plan that keeps your store fast, up to date and improving after launch.</p>
              <ul className="grid sm:grid-cols-2 gap-3">
                {carePlan.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-slate-200">
                    <CheckCircle size={18} className="text-emerald-400" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <NeedsInput>the monthly price.</NeedsInput>
              <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 text-slate-950 rounded-full font-bold hover:bg-emerald-400 transition-all">
                Ask about care plans <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide text-sm">Our work</span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-4">Shopify work you can check.</h2>
            <p className="text-lg text-gray-500">The problem, what we built and what changed for the store.</p>
          </div>

          <Link
            to="/case-studies/reviews-rewards"
            className="group block rounded-2xl bg-slate-950 text-white p-8 md:p-12 relative overflow-hidden hover:shadow-2xl transition-shadow"
          >
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-sm font-medium">
                <Wrench size={16} /> Case study · Custom Shopify app
              </span>
              <h3 className="text-2xl md:text-4xl font-bold leading-tight">Reviews &amp; Rewards: one app replacing a costly SaaS stack</h3>
              <p className="text-slate-300 text-lg">
                A custom Shopify app for Doomlings that brings product reviews, photo and video reviews and a points-based loyalty program into one place, moved off Yotpo with no data lost.
              </p>
              <span className="inline-flex items-center gap-2 text-emerald-300 font-semibold group-hover:gap-3 transition-all">
                Read the case study <ArrowRight size={18} />
              </span>
            </div>
          </Link>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 p-6 text-amber-900">
                <p className="font-semibold mb-2">Case study {n + 1}</p>
                <p className="text-sm">Needs your input: a Shopify client, the problem, what you built and one result with a number.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials from the database (section hides itself when empty) */}
      <Testimonials title="What our clients say" />
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-16">
        <NeedsInput>
          client permission to show real names, photos and store links on testimonials, and your Shopify Partner Directory link once you have reviews there.
        </NeedsInput>
      </div>

      {/* Sectionova */}
      <section className="py-20 bg-emerald-50 border-y border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-[auto_1fr] gap-8 items-center">
          <div className="w-20 h-20 rounded-2xl bg-slate-900 flex items-center justify-center">
            <Sparkles className="text-emerald-400" size={36} />
          </div>
          <div>
            <span className="text-emerald-700 font-semibold uppercase tracking-wide text-sm">From the same team</span>
            <h2 className="text-3xl font-bold text-slate-900 mt-2 mb-3">Sectionova: ready-made sections for any Shopify theme</h2>
            <p className="text-lg text-slate-600 max-w-3xl">
              Our own Shopify app adds ready-made page sections, each with the same spacing and layout settings, to any theme. It’s coming soon to the Shopify App Store, and every Growth store gets it.
            </p>
          </div>
        </div>
      </section>

      {/* Process */}
      <ProcessTimeline />

      {/* Add-ons */}
      <section className="py-20 bg-slate-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">Need more than a store?</h2>
            <p className="text-gray-500 text-lg">We also build WordPress sites, custom web apps, brand identities and video, on their own or alongside your store.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {addOns.map(({ icon: Icon, title, path }) => (
              <Link key={path} to={path} className="flex items-center gap-4 p-5 rounded-xl bg-white border border-gray-200 hover:border-slate-300 hover:shadow-md transition-all">
                <Icon className="text-slate-500" size={24} />
                <span className="font-semibold text-slate-900">{title}</span>
                <ArrowRight size={16} className="ml-auto text-gray-400" />
              </Link>
            ))}
          </div>
          <Link to="/subwebs" className="inline-flex items-center gap-2 mt-8 text-sm text-gray-500 hover:text-slate-900">
            <FlaskConical size={16} /> Wbify Labs: tools and side projects
          </Link>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-slate-950 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Tell us about your store.</h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            Share what you sell and what’s not working yet. We’ll suggest the package that fits, or a custom plan if none does.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/start-project" className="inline-flex items-center justify-center gap-2 px-10 py-5 bg-emerald-500 text-slate-950 rounded-full font-bold text-lg hover:bg-emerald-400 transition-all">
              Start your Shopify project <ArrowRight size={20} />
            </Link>
            <Link to="/contact" className="inline-flex items-center justify-center px-10 py-5 border border-white/20 rounded-full font-medium text-lg hover:bg-white/10 transition-all">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePreview;
