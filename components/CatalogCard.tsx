// Catalog card — poster-style tile: a big app-icon box with the product's real
// logo (its official site's icon), name below in bold, short description under
// it. If the icon fails to load, falls back to an original letter-mark tile.

"use client";

import { useState } from "react";
import { letterIcon } from "@/lib/icons";

interface Props {
  name: string;
  blurb: string;
  category: string;
  domain?: string;
  index?: number;
}

export default function CatalogCard({ name, blurb, category, domain, index = 0 }: Props) {
  const [imgOk, setImgOk] = useState(true);
  const showLogo = Boolean(domain) && imgOk;

  return (
    <div
      className="tool-card group flex flex-col items-center rounded-2xl p-5 text-center"
      style={{ animationDelay: `${Math.min(index, 11) * 60}ms` }}
    >
      <span className="tool-icon flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-black/5">
        {showLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
            alt={`${name} logo`}
            loading="lazy"
            onError={() => setImgOk(false)}
            className="h-11 w-11 object-contain"
          />
        ) : (
          <span
            className="block h-11 w-11 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: letterIcon(name) }}
            aria-hidden
          />
        )}
      </span>
      <h3 className="mt-3 text-sm font-bold leading-snug text-slate-100 transition-colors group-hover:text-brand-light">
        {name}
      </h3>
      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-slate-400">{blurb}</p>
      <span className="mt-3 inline-block rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-semibold text-brand-light ring-1 ring-brand/30">
        {category}
      </span>
    </div>
  );
}
