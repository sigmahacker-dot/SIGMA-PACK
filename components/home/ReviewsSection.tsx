// Reviews section — the owner's real customer reviews (from his WhatsApp,
// shown verbatim with the original screenshots) + approved reviews submitted
// through the site + a submission form (new reviews appear after approval).

"use client";

import { useEffect, useState } from "react";

interface Review {
  id?: string;
  name: string;
  rating: number;
  text: string;
  shot?: string;
  full?: string;
  featured?: boolean;
}

const FEATURED: Review[] = [
  {
    name: "Shubham Chaudhary",
    rating: 5,
    shot: "/reviews/crop-shubham.jpg",
    full: "/reviews/review-shubham.jpg",
    featured: true,
    text: "Honestly, VIP Channel join karne ka experience kaafi accha raha. Channel mein latest working methods, useful tips & tricks, premium tools, exclusive updates aur bhi kaafi valuable content milta hai. Sabse acchi baat ye hai ki regularly naye-naye methods share kiye jaate hain, jisse kaafi kuch naya seekhne ko milta hai. Totally worth it! Highly recommended.",
  },
  {
    name: "DeStRoyEd",
    rating: 5,
    shot: "/reviews/crop-destroyed.jpg",
    full: "/reviews/review-destroyed.jpg",
    featured: true,
    text: "Sigma Pack Sir Bhot He acha he mene dekha tu main shock hogia itna ache methods aur Paid cheziain free main de rahi ho",
  },
  {
    name: "Chand Abbas Joiya",
    rating: 5,
    shot: "/reviews/crop-chand.jpg",
    full: "/reviews/review-chand.jpg",
    featured: true,
    text: "Kaamal methods hn sir Jo apny share kiye Hoye hn",
  },
  {
    name: "Haseeb",
    rating: 5,
    shot: "/reviews/crop-haseeb.jpg",
    full: "/reviews/review-haseeb.jpg",
    featured: true,
    text: "Bhai review ma Thora Time lag gaya Channel visit kar raha tha mojha visit karna ka baad realize hoya. Mojha bhut pahla ana chaiya tha yaha or Mare Energy waste nhi hoe bilkul sahe jaga Lage ha Much of Knowledge ful things or bhot se premium tricks yane ka paisa bachna ka liya better option apka channel ha",
  },
];

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="15" height="15" viewBox="0 0 24 24" fill={i < n ? "#F59E0B" : "none"} stroke="#F59E0B" strokeWidth="1.8" aria-hidden>
          <path d="M12 3.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.5l-5.1 2.8L8 13.6 3.7 9.6l5.8-.7L12 3.6z" />
        </svg>
      ))}
    </span>
  );
}

function ReviewCard({ r }: { r: Review }) {
  return (
    <div className="glass card-glow flex flex-col rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2">
        <Stars n={r.rating} />
        {r.featured && (
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500 ring-1 ring-emerald-500/30">
            Real WhatsApp Review
          </span>
        )}
      </div>
      {r.shot && (
        <a
          href={r.full ?? r.shot}
          target="_blank"
          rel="noreferrer"
          className="mt-3 block overflow-hidden rounded-xl shadow-md ring-1 ring-black/10 transition-transform hover:scale-[1.01]"
          title="Poora screenshot dekhein"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={r.shot} alt={`${r.name} ka WhatsApp review`} loading="lazy" className="w-full" />
        </a>
      )}
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{r.text}</p>
      <div className="mt-4">
        <span className="text-sm font-bold text-slate-100">{r.name}</span>
      </div>
    </div>
  );
}

export default function ReviewsSection() {
  const [extra, setExtra] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/reviews", { cache: "no-store" });
        if (alive && res.ok) {
          const data = await res.json();
          setExtra((data.reviews ?? []) as Review[]);
        }
      } catch {
        /* reviews api not ready yet */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, rating, text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error ?? "Review submit nahi ho saka. Dobara try karein.");
        return;
      }
      setMsg(data.message ?? "Shukriya! Aapka review approval ke baad nazar aayega.");
      setName("");
      setText("");
      setRating(5);
    } catch {
      setMsg("Connection ka masla hai — dobara try karein.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="reveal mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-light">
          Member Reviews
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-slate-100 sm:text-3xl">
          Members <span className="text-gradient-orange">Kya Kehte Hain</span>
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
          Ye real reviews hain — hamare members ne khud WhatsApp par bheje. Screenshot ke saath
          verify karein.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[...FEATURED, ...extra].map((r, i) => (
          <ReviewCard key={r.id ?? `f-${i}`} r={r} />
        ))}
      </div>

      <form onSubmit={submit} className="glass mx-auto mt-8 max-w-2xl rounded-2xl p-5 sm:p-6">
        <h3 className="text-base font-bold text-slate-100">Apna review dein</h3>
        <p className="mt-1 text-xs text-slate-400">Review admin approval ke baad website par nazar aayega.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={60}
            placeholder="Aapka naam"
            className="input-dark w-full rounded-xl px-4 py-2.5 text-sm"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="input-dark w-full rounded-xl px-4 py-2.5 text-sm"
            aria-label="Rating"
          >
            <option value={5}>5 Stars — Excellent</option>
            <option value={4}>4 Stars — Good</option>
            <option value={3}>3 Stars — Average</option>
            <option value={2}>2 Stars — Poor</option>
            <option value={1}>1 Star — Bad</option>
          </select>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          maxLength={600}
          rows={3}
          placeholder="Sigma Pack ke baare mein apna experience likhein…"
          className="input-dark mt-3 w-full rounded-xl px-4 py-2.5 text-sm"
        />
        {msg && <p className="mt-3 text-sm text-brand-light">{msg}</p>}
        <button type="submit" disabled={sending} className="btn-primary mt-4 w-full text-sm disabled:opacity-60">
          {sending ? "Bhej rahe hain…" : "Submit Review"}
        </button>
      </form>
    </section>
  );
}
