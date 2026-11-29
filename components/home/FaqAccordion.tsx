// FAQ accordion (client) — all copy original, in our own words.

"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "What is Sigma Pack?",
    a: "Sigma Pack ek private Telegram VIP channel hai jisme 1100+ tools aur resources milte hain — AI tools aur subscriptions, courses, premium apps, social media bundles aur working methods. Ek saal se chal raha hai, 145+ members hain aur ab tak 1M+ data share ho chuka hai. Ye sab educational purposes ke liye hai.",
  },
  {
    q: "Price kya hai — monthly hai ya one-time?",
    a: "Sirf Rs 1,000 one-time. Koi monthly fee nahi — ek dafa pay karein aur lifetime access lein. Channel mein roz naye updates aate rehte hain, wo bhi isi mein shamil hain.",
  },
  {
    q: "Payment kaise karni hai?",
    a: "Order page par SadaPay account diya hota hai (Yawar Abbas — 03555052009). Rs 1,000 us par bhejein, phir payment ka screenshot website par hi upload kar dein (ya WhatsApp par bhej dein). Hamari team verify karke aapki access activate kar deti hai — aam tor par usi din.",
  },
  {
    q: "Payment ke baad access kaise milega?",
    a: "Verification ke baad aapke Dashboard par private Telegram channel ka invite link nazar aayega. Us par tap karke channel join kar lein — tamam tools, courses aur bundles wahi milenge.",
  },
  {
    q: "Promo code kahan lagta hai?",
    a: "Plans page par promo code wala box hai. Code enter karke order banayein — discount khud apply ho jayega aur final price order page par nazar aayegi.",
  },
  {
    q: "Koi masla ho to support kaise milega?",
    a: "WhatsApp par message karein — hamari team aapki madad karegi. Agar koi method ya link kaam na kare to channel mein update ya replacement share kar diya jata hai.",
  },
];

export default function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="glass overflow-hidden rounded-2xl">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="text-sm font-bold text-slate-100 sm:text-base">{f.q}</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="#7C3AED"
                strokeWidth="2.5"
                strokeLinecap="round"
                className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                aria-hidden
              >
                <path d="M4 7l5 5 5-5" />
              </svg>
            </button>
            {isOpen && <p className="px-5 pb-5 text-sm leading-relaxed text-slate-400">{f.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
