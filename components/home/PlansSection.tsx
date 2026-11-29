// Plans section on the home page: all plans from /api/plans, CTA to /plans.

"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import PlanCard from "../PlanCard";
import type { Plan } from "../types";

export default function PlansSection() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <section id="plans" className="reveal mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
          One Pack. <span className="text-gradient-orange">Lifetime Access.</span>
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
          Sirf Rs 1,000 one-time — koi monthly fee nahi. SadaPay se pay karein, screenshot upload
          karein, aur private Telegram channel ki lifetime access payein.
        </p>
      </div>

      {loading ? (
        <div className="mx-auto grid max-w-md grid-cols-1 gap-5">
          <div className="glass h-80 animate-pulse rounded-2xl" />
        </div>
      ) : plans.length > 0 ? (
        <>
          <div className={plans.length === 1 ? "mx-auto grid max-w-md grid-cols-1 gap-5" : "grid grid-cols-1 gap-5 md:grid-cols-3"}>
            {plans.map((p, i) => (
              <PlanCard key={p.id} plan={p} highlight={plans.length === 1 || (i === 1 && plans.length > 2)} onChoose={() => router.push("/plans")} loading={false} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/plans" className="btn-primary">
              Get Lifetime Access
            </Link>
          </div>
        </>
      ) : (
        <p className="glass rounded-2xl p-6 text-center text-sm text-slate-400">
          Plans are being loaded — check back shortly.
        </p>
      )}
    </section>
  );
}
