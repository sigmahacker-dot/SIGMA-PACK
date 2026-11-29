// Hero right-side card: the one product — Lifetime Access, Rs 1,000 one-time,
// with the pack's real numbers (owner-supplied): 1100+ resources, 145+ members,
// 1M+ data shared, running for 1 year.

import Link from "next/link";

export default function HeroCard() {
  const items = [
    { value: "1100+", label: "Tools & resources" },
    { value: "145+", label: "Channel members" },
    { value: "1M+", label: "Data shared" },
  ];

  const includes = [
    "Private Telegram VIP channel — lifetime access",
    "AI tools, courses, premium apps & methods",
    "Daily updates — new content har roz",
    "One-time payment — koi monthly fee nahi",
  ];

  return (
    <div className="glass card-glow w-full rounded-3xl p-6 sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Sigma Pack — Lifetime Access</h2>
          <p className="mt-1 text-sm text-slate-400">Sab kuch ek hi private Telegram channel mein:</p>
        </div>
        <span className="shrink-0 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">LIFETIME</span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {items.map((it) => (
          <div key={it.label} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
            <div className="text-xl font-extrabold text-gradient-orange sm:text-2xl">{it.value}</div>
            <div className="mt-1 text-[11px] leading-tight text-slate-400">{it.label}</div>
          </div>
        ))}
      </div>
      <ul className="mt-5 space-y-2">
        {includes.map((t) => (
          <li key={t} className="flex items-start gap-2 text-sm text-slate-300">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" className="mt-0.5 shrink-0" aria-hidden>
              <path d="M3 8.5l3.2 3.2L13 5" />
            </svg>
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 rounded-2xl border border-brand/30 bg-brand/10 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-slate-100">One-time price</p>
          <p className="text-2xl font-extrabold text-gradient-orange">Rs 1,000</p>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          SadaPay se pay karein, screenshot upload karein — verification ke baad channel access
          aapke dashboard par mil jayega.
        </p>
        <Link href="/plans" className="btn-primary mt-3 w-full text-sm">
          Get Lifetime Access
        </Link>
        <p className="mt-2 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-light hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
