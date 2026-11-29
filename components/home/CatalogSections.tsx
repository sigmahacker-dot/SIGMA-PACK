// Catalog sections — every product in the pack as a poster-style box (real
// app icon, title, short description), grouped by category. Data comes from
// lib/catalog.ts.

import Link from "next/link";
import CatalogCard from "../CatalogCard";
import { CATALOG, CATALOG_COUNT } from "@/lib/catalog";

export default function CatalogSections({ preview = false }: { preview?: boolean }) {
  return (
    <section className="reveal mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-light">
          What&apos;s Included
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-slate-100 sm:text-3xl">
          {CATALOG_COUNT} Headline Packs — <span className="text-gradient-orange">1100+ Resources Inside</span>
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
          Ye sab kuch aapko ek hi private Telegram channel mein milta hai — AI tools, courses,
          premium apps, methods aur bundles. Lifetime access, sirf Rs 1,000 one-time.
        </p>
      </div>

      {CATALOG.map((cat) => {
        const items = preview ? cat.items.slice(0, 8) : cat.items;
        return (
          <div key={cat.title} className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-light font-display text-sm font-extrabold text-white">
                {cat.icon}
              </span>
              <h3 className="font-display text-lg font-bold text-slate-100 sm:text-xl">{cat.title}</h3>
              <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-xs font-semibold text-brand-light ring-1 ring-brand/30">
                {cat.items.length} items
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((it, i) => (
                <CatalogCard key={it.name} name={it.name} blurb={it.blurb} category={cat.title} domain={it.domain} index={i} />
              ))}
            </div>
            {preview && cat.items.length > items.length && (
              <p className="mt-3 text-sm text-slate-400">
                + {cat.items.length - items.length} more in this category —{" "}
                <Link href="/tools" className="font-semibold text-brand-light hover:underline">
                  poori list dekhein
                </Link>
              </p>
            )}
          </div>
        );
      })}
    </section>
  );
}
