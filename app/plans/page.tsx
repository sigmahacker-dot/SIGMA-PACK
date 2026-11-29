// Plans page: the single Lifetime Access product → create order (with an
// optional promo code) if logged in, else send to signup.

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PlanCard from "@/components/PlanCard";
import type { Plan } from "@/components/types";

export default function PlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [choosing, setChoosing] = useState<string | number | null>(null);
  const [error, setError] = useState("");
  const [promo, setPromo] = useState("");
  const [promoMsg, setPromoMsg] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/plans", { cache: "no-store" });
        if (alive && res.ok) {
          const data = await res.json();
          const list: Plan[] = data.plans ?? [];
          setPlans(list.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)));
        }
      } catch {
        /* plans api not ready yet */
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const onChoose = async (plan: Plan) => {
    setError("");
    setPromoMsg("");
    setChoosing(plan.id);
    try {
      // Check auth first
      const me = await fetch("/api/auth/me", { cache: "no-store" });
      if (!me.ok) {
        router.push(`/signup?plan=${plan.id}`);
        return;
      }
      // Create the order (promo code applied server-side)
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan_id: plan.id, promo_code: promo.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create your order. Please try again.");
        return;
      }
      if (promo.trim() && data.order?.discount_pkr > 0) {
        setPromoMsg(`Promo lag gaya — Rs ${Number(data.order.discount_pkr).toLocaleString("en-PK")} discount mila.`);
      }
      router.push(`/orders/${data.order.id}`);
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setChoosing(null);
    }
  };

  return (
    <div className="min-h-screen bg-navy text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="text-center">
          <span className="inline-block rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-light">
            One-Time Payment — Lifetime Access
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-100 sm:text-4xl">
            Sigma Pack <span className="text-gradient-orange">Lifetime</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
            Ek hi product hai: 1100+ tools &amp; resources wala private Telegram channel — sirf
            Rs 1,000 one-time. SadaPay se pay karein, screenshot upload karein, access payein.
          </p>
        </div>

        {error && (
          <div className="mx-auto mt-6 max-w-xl rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mx-auto mt-8 max-w-md">
          <label htmlFor="promo" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Promo code (agar hai to)
          </label>
          <input
            id="promo"
            value={promo}
            onChange={(e) => setPromo(e.target.value.toUpperCase())}
            placeholder="Masalan: SIGMA10"
            maxLength={24}
            className="input-dark mt-2 w-full rounded-xl px-4 py-3 text-sm uppercase tracking-widest"
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Code order banate waqt apply hoga — ghalat code par order nahi banega.
          </p>
          {promoMsg && <p className="mt-1 text-sm text-emerald-500">{promoMsg}</p>}
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="mx-auto grid max-w-md grid-cols-1 gap-5">
              <div className="glass h-80 animate-pulse rounded-2xl" />
            </div>
          ) : plans.length > 0 ? (
            <div className={plans.length === 1 ? "mx-auto grid max-w-md grid-cols-1 gap-5" : "grid grid-cols-1 gap-5 md:grid-cols-3"}>
              {plans.map((p, i) => (
                <PlanCard
                  key={p.id}
                  plan={p}
                  highlight={plans.length === 1 || (i === 1 && plans.length > 2)}
                  onChoose={onChoose}
                  loading={choosing === p.id}
                />
              ))}
            </div>
          ) : (
            <div className="glass mx-auto max-w-md rounded-2xl p-10 text-center">
              <p className="text-sm font-semibold text-slate-300">Plan load ho raha hai.</p>
              <p className="mt-1 text-sm text-slate-500">Please refresh the page in a moment.</p>
            </div>
          )}
        </div>

        <p className="mx-auto mt-8 max-w-xl text-center text-xs text-slate-500">
          Payment SadaPay par hoti hai — account details order page par milengi. Ye sab educational
          purposes ke liye hai.
        </p>
      </main>
      <Footer />
    </div>
  );
}
