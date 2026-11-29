// What's Included page: the full Sigma Pack catalog — search + category chips.
// Everything listed here lives inside the private Telegram channel and unlocks
// with the single Lifetime Access product (Rs 1,000 one-time).

"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ToolCard from "@/components/ToolCard";
import { CATALOG, CATALOG_COUNT } from "@/lib/catalog";
import { letterIcon } from "@/lib/icons";
import type { Tool } from "@/components/types";

function toTool(name: string, blurb: string, category: string, i: number): Tool {
  return {
    id: `${category}-${i}`,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    category,
    description: blurb,
    icon_svg: letterIcon(name),
    url: "",
  };
}

function ToolsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "";
  const [q, setQ] = useState("");
  const [category, setCategory] = useState(initialCategory);

  const categories = CATALOG.map((c) => c.title);

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    return CATALOG.map((cat) => ({
      ...cat,
      items: cat.items.filter((it) => {
        if (category && cat.title !== category) return false;
        if (!query) return true;
        return it.name.toLowerCase().includes(query) || it.blurb.toLowerCase().includes(query);
      }),
    })).filter((cat) => cat.items.length > 0);
  }, [q, category]);

  const shownCount = visible.reduce((n, c) => n + c.items.length, 0);

  return (
    <div className="min-h-screen bg-navy text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="text-center">
          <span className="inline-block rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-light">
            Private Telegram Channel
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-100 sm:text-4xl">
            What&apos;s <span className="text-gradient-orange">Included</span>
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
            {CATALOG_COUNT} headline packs — aur unke andar 1100+ tools &amp; resources. Ye sab kuch
            ek hi private Telegram channel mein milta hai, lifetime access ke saath, sirf Rs 1,000
            one-time.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-xl">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search karein — masalan Canva, VPN, Reels…"
            className="input-dark w-full rounded-full px-5 py-3 text-sm"
            aria-label="Search the catalog"
          />
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setCategory("")}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              category === ""
                ? "bg-brand text-white"
                : "border border-white/15 text-slate-300 hover:border-brand/60 hover:text-brand-light"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(category === c ? "" : c)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                category === c
                  ? "bg-brand text-white"
                  : "border border-white/15 text-slate-300 hover:border-brand/60 hover:text-brand-light"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          {shownCount} items dikh rahe hain
        </p>

        {visible.map((cat) => (
          <div key={cat.title} className="mt-8">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-light font-display text-sm font-extrabold text-white">
                {cat.icon}
              </span>
              <h2 className="font-display text-lg font-bold text-slate-100 sm:text-xl">{cat.title}</h2>
              <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-xs font-semibold text-brand-light ring-1 ring-brand/30">
                {cat.items.length} items
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {cat.items.map((it, i) => (
                <ToolCard key={it.name} tool={toTool(it.name, it.blurb, cat.title, i)} index={i} />
              ))}
            </div>
          </div>
        ))}

        {visible.length === 0 && (
          <div className="glass mx-auto mt-10 max-w-md rounded-2xl p-8 text-center">
            <p className="text-sm font-semibold text-slate-200">Kuch nahi mila</p>
            <p className="mt-1 text-sm text-slate-400">Search ya category badal kar dobara try karein.</p>
          </div>
        )}

        <div className="cta-band mt-12 rounded-3xl p-8 text-center sm:p-10">
          <h2 className="font-display text-2xl font-extrabold text-white">Ye sab — sirf Rs 1,000 mein, lifetime</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/70">
            SadaPay se pay karein, screenshot upload karein, aur channel join karein.
          </p>
          <Link href="/plans" className="btn-primary mt-5">
            Get Lifetime Access
          </Link>
          <p className="mt-3 text-xs text-white/50">Note: Ye sab educational purposes ke liye hai.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function ToolsPage() {
  return (
    <Suspense fallback={null}>
      <ToolsContent />
    </Suspense>
  );
}
