// Sigma Pack home page — server component; dynamic blocks live in client components.
// All copy is original, written for Sigma Pack (not copied from any reference).

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroCard from "@/components/home/HeroCard";
import StatsStrip from "@/components/home/StatsStrip";
import CatalogSections from "@/components/home/CatalogSections";
import PlansSection from "@/components/home/PlansSection";
import ReviewsSection from "@/components/home/ReviewsSection";
import FaqAccordion from "@/components/home/FaqAccordion";
import RevealFx from "@/components/home/RevealFx";
import { CATALOG } from "@/lib/catalog";

const MARQUEE_ITEMS = CATALOG.flatMap((c) => c.items.map((i) => i.name));

const STEPS = [
  {
    n: "1",
    title: "Register karein",
    text: "Free account banayein — sirf naam, email aur password chahiye.",
  },
  {
    n: "2",
    title: "Rs 1,000 SadaPay par bhejein",
    text: "Order page par diye gaye SadaPay account (Yawar Abbas) par one-time payment karein.",
  },
  {
    n: "3",
    title: "Screenshot upload karein",
    text: "Payment ka screenshot website par hi upload kar dein — ya WhatsApp par bhej dein.",
  },
  {
    n: "4",
    title: "Channel access payein",
    text: "Verification ke baad private Telegram channel ka invite link aapke dashboard par mil jayega — lifetime ke liye.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-navy text-slate-100">
      <Navbar />

      {/* HERO */}
      <section className="hero-grid-bg">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-2">
          {/* Left: headline + copy */}
          <div>
            <span className="anim-rise inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-light">
              <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-emerald-500" />
              1100+ tools &amp; resources — one private channel
            </span>
            <h1 className="anim-rise mt-4 font-display text-4xl font-extrabold leading-tight text-slate-100 sm:text-5xl lg:text-6xl" style={{ animationDelay: "90ms" }}>
              SIGMA PACK — <span className="text-gradient-orange">Lifetime Access</span>
            </h1>
            <p className="anim-rise mt-5 max-w-lg text-base leading-relaxed text-slate-400 sm:text-lg" style={{ animationDelay: "180ms" }}>
              1100+ tools, courses, premium apps aur working methods — sab kuch ek hi private
              Telegram channel mein. Sirf Rs 1,000 one-time, lifetime access. Ek saal se chal raha
              hai, 145+ members aur 1M+ data already share ho chuka hai — aur roz naye updates
              aate rehte hain.
            </p>
            <div className="anim-rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: "270ms" }}>
              <Link href="/plans" className="btn-primary">
                Get Lifetime Access — Rs 1,000
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3 font-semibold text-slate-100 transition-colors hover:border-brand/60 hover:text-brand-light"
              >
                Dekhein Kya Kya Milta Hai
              </Link>
            </div>
            <div className="anim-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-400" style={{ animationDelay: "360ms" }}>
              <span className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                  <path d="M3 8.5l3.2 3.2L13 5" />
                </svg>
                No credit card needed
              </span>
              <span className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                  <path d="M3 8.5l3.2 3.2L13 5" />
                </svg>
                SadaPay accepted — one-time Rs 1,000
              </span>
              <span className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                  <path d="M3 8.5l3.2 3.2L13 5" />
                </svg>
                WhatsApp support
              </span>
            </div>
          </div>

          {/* Right: live stats glass card */}
          <div className="anim-rise" style={{ animationDelay: "220ms" }}>
            <HeroCard />
          </div>
        </div>
      </section>

      {/* MARQUEE — scrolling strip of what's inside */}
      <div className="marquee border-y border-white/10 py-3.5" aria-hidden>
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((n, i) => (
            <span key={i} className="flex items-center gap-11 whitespace-nowrap text-sm font-semibold text-slate-400">
              {n}
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
          ))}
        </div>
      </div>

      {/* SHOWCASE BAND — deep purple strip with three highlight cards */}
      <section className="cta-band reveal">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:grid-cols-3">
          <div className="show-sc1 rounded-3xl p-6 text-white">
            <div className="font-display text-3xl font-extrabold">1100+ Resources</div>
            <h3 className="mt-1 font-display text-lg font-bold">Tools, courses, apps &amp; methods</h3>
            <p className="mt-1 text-sm text-white/80">AI tools, subscriptions, premium apps, reels bundles aur source codes — sab ek hi channel mein.</p>
          </div>
          <div className="show-sc2 rounded-3xl p-6 text-white">
            <div className="font-display text-3xl font-extrabold">Rs 1,000</div>
            <h3 className="mt-1 font-display text-lg font-bold">One-time — lifetime access</h3>
            <p className="mt-1 text-sm text-white/80">Ek dafa pay karein, hamesha ke liye access payein. Koi monthly fee nahi, koi renewal nahi.</p>
          </div>
          <div className="show-sc3 rounded-3xl p-6 text-white">
            <div className="font-display text-3xl font-extrabold">145+ Members</div>
            <h3 className="mt-1 font-display text-lg font-bold">1M+ data — 1 saal se running</h3>
            <p className="mt-1 text-sm text-white/80">Private Telegram VIP channel — roz naye methods aur updates share hote hain.</p>
          </div>
        </div>
      </section>

      <StatsStrip />
      <CatalogSections preview />
      <PlansSection />

      {/* HOW IT WORKS */}
      <section className="reveal mx-auto max-w-6xl px-4 py-12">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-extrabold text-slate-100 sm:text-3xl">
            How It <span className="text-gradient-orange">Works</span>
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
            Register se channel access tak — sirf chaar asaan steps.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="glass card-glow rounded-2xl p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-light text-lg font-extrabold text-slate-100">
                {s.n}
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-100">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <ReviewsSection />

      {/* FAQ */}
      <section className="reveal mx-auto max-w-6xl px-4 py-12">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-extrabold text-slate-100 sm:text-3xl">
            Frequently Asked <span className="text-gradient-orange">Questions</span>
          </h2>
        </div>
        <FaqAccordion />
      </section>

      {/* Final CTA */}
      <section className="reveal mx-auto max-w-6xl px-4 pb-16">
        <div className="cta-band relative overflow-hidden rounded-3xl p-8 text-center sm:p-12">
          <div className="relative">
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Ready to join <span className="text-gradient-orange inline-block">145+ members</span>?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/70">
              Rs 1,000 one-time — aur 1100+ tools &amp; resources ki lifetime access aapki.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="btn-primary">
                Create Free Account
              </Link>
              <Link
                href="/plans"
                className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition-colors hover:border-white/70"
              >
                Get Lifetime Access
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <RevealFx />
    </div>
  );
}
