// Order page: summary + SadaPay payment details + screenshot upload + WhatsApp fallback.

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { Order, PaymentInfo } from "@/components/types";
import { copyText, formatRs } from "@/components/types";

function PayNumber({ label, name, number, copied, onCopy }: { label: string; name?: string; number: string; copied: boolean; onCopy: () => void }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-lg font-bold text-white">{number}</p>
          {name && <p className="text-xs text-slate-400">Account title: {name}</p>}
        </div>
        <button
          onClick={onCopy}
          className="shrink-0 rounded-xl border border-brand/50 px-3 py-1.5 text-xs font-bold text-brand-light hover:bg-brand/10"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

export default function OrderPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [planName, setPlanName] = useState("");
  const [payment, setPayment] = useState<PaymentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const [shotPreview, setShotPreview] = useState("");
  const [shotData, setShotData] = useState("");
  const [shotUploaded, setShotUploaded] = useState(false);
  const [shotBusy, setShotBusy] = useState(false);
  const [shotMsg, setShotMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const me = await fetch("/api/auth/me", { cache: "no-store" });
        if (!me.ok) {
          router.push("/login");
          return;
        }
        const res = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
        if (!res.ok) {
          if (alive) setError("Order not found. It may belong to a different account.");
          return;
        }
        const data = await res.json();
        if (alive) {
          setOrder(data.order ?? null);
          setPlanName(data.plan_name ?? data.order?.plan_name ?? "");
          setPayment(data.payment ?? null);
          if (data.order?.has_screenshot) setShotUploaded(true);
        }
      } catch {
        if (alive) setError("Something went wrong while loading your order.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [orderId, router]);

  const copyNumber = async (label: string, value: string) => {
    const ok = await copyText(value);
    setCopied(ok ? label : "");
    if (ok) setTimeout(() => setCopied(""), 2000);
  };

  const onPickShot = (f: File | undefined) => {
    setShotMsg("");
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setShotMsg("Sirf image file select karein.");
      return;
    }
    if (f.size > 2_600_000) {
      setShotMsg("Image 2.5 MB se bari hai — chhoti screenshot select karein.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result ?? "");
      setShotPreview(url);
      setShotData(url);
    };
    reader.readAsDataURL(f);
  };

  const uploadShot = async () => {
    if (!shotData) return;
    setShotBusy(true);
    setShotMsg("");
    try {
      const res = await fetch(`/api/orders/${orderId}/screenshot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: shotData }),
      });
      const data = await res.json();
      if (!res.ok) {
        setShotMsg(data.error ?? "Upload nahi ho saka — dobara try karein.");
        return;
      }
      setShotUploaded(true);
      setShotMsg("Screenshot mil gaya hai. Team verify karke access activate kar degi.");
    } catch {
      setShotMsg("Connection ka masla hai — dobara try karein.");
    } finally {
      setShotBusy(false);
    }
  };

  const waText = order
    ? `Assalam o Alaikum! Maine Sigma Pack buy kiya hai.\nPlan: ${planName}\nAmount: ${formatRs(order.price_pkr)}\nOrder: ${orderId}\nPayment screenshot attach kar raha hoon. Please activate kar dein.`
    : "";

  const discount = order?.discount_pkr ?? 0;
  const listPrice = (order?.price_pkr ?? 0) + discount;

  return (
    <div className="min-h-screen bg-navy text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="font-display text-3xl font-extrabold text-slate-100">
          Complete Your <span className="text-gradient-orange">Payment</span>
        </h1>

        {loading ? (
          <div className="glass mt-6 h-64 animate-pulse rounded-3xl" />
        ) : error ? (
          <div className="glass mt-6 rounded-3xl p-8 text-center">
            <p className="text-sm font-semibold text-red-300">{error}</p>
            <Link href="/plans" className="btn-primary mt-4 inline-flex">
              Back to Plans
            </Link>
          </div>
        ) : (
          order && (
            <div className="mt-6 space-y-5">
              {/* Order summary */}
              <div className="glass card-glow rounded-3xl p-6">
                <h2 className="text-lg font-bold text-slate-100">Order Summary</h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Order ID</span>
                    <span className="font-mono text-xs text-slate-200">{String(order.id)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Product</span>
                    <span className="font-semibold text-slate-100">{planName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Access</span>
                    <span className="text-slate-100">{order.months >= 600 ? "Lifetime" : order.months === 1 ? "1 month" : `${order.months} months`}</span>
                  </div>
                  {discount > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Price</span>
                        <span className="text-slate-300">{formatRs(listPrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Promo {order.promo_code ? `(${order.promo_code})` : ""}</span>
                        <span className="font-semibold text-emerald-500">− {formatRs(discount)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between border-t border-white/10 pt-2.5">
                    <span className="text-slate-400">Amount to pay</span>
                    <span className="text-lg font-extrabold text-gradient-orange">{formatRs(order.price_pkr)}</span>
                  </div>
                </div>
              </div>

              {/* Payment box */}
              {payment && (
                <div className="glass card-glow rounded-3xl p-6">
                  <h2 className="text-lg font-bold text-slate-100">SadaPay par payment bhejein</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Exactly <span className="font-bold text-slate-100">{formatRs(order.price_pkr)}</span> is
                    SadaPay account par bhejein:
                  </p>
                  <div className="mt-4">
                    <PayNumber
                      label="SadaPay"
                      name={payment.sadapay_name ?? "Yawar Abbas"}
                      number={payment.sadapay_number ?? "03555052009"}
                      copied={copied === "SadaPay"}
                      onCopy={() => copyNumber("SadaPay", payment.sadapay_number ?? "03555052009")}
                    />
                  </div>
                  {(payment.jazzcash_number || payment.easypaisa_number) && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {payment.jazzcash_number && (
                        <PayNumber
                          label="JazzCash (alternative)"
                          number={payment.jazzcash_number}
                          copied={copied === "JazzCash"}
                          onCopy={() => copyNumber("JazzCash", payment.jazzcash_number)}
                        />
                      )}
                      {payment.easypaisa_number && (
                        <PayNumber
                          label="Easypaisa (alternative)"
                          number={payment.easypaisa_number}
                          copied={copied === "Easypaisa"}
                          onCopy={() => copyNumber("Easypaisa", payment.easypaisa_number)}
                        />
                      )}
                    </div>
                  )}

                  {/* Screenshot upload */}
                  <div className="mt-6 rounded-2xl border border-brand/30 bg-brand/10 p-4">
                    <h3 className="text-sm font-bold text-slate-100">Payment ka screenshot upload karein</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Payment ke baad screenshot yahin upload kar dein — team verify karke aapki access
                      activate kar degi.
                    </p>
                    {shotUploaded && !shotPreview && (
                      <p className="mt-3 rounded-xl bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-500 ring-1 ring-emerald-500/30">
                        Screenshot mil gaya hai — verification pending hai.
                      </p>
                    )}
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => onPickShot(e.target.files?.[0])}
                    />
                    {shotPreview && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={shotPreview} alt="Payment screenshot preview" className="mt-3 max-h-64 w-auto rounded-xl border border-white/10" />
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        onClick={() => fileRef.current?.click()}
                        className="rounded-xl border border-brand/50 px-4 py-2 text-sm font-bold text-brand-light hover:bg-brand/10"
                      >
                        {shotPreview || shotUploaded ? "Screenshot badlein" : "Screenshot select karein"}
                      </button>
                      {shotData && (
                        <button onClick={uploadShot} disabled={shotBusy} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">
                          {shotBusy ? "Upload ho raha hai…" : "Upload karein"}
                        </button>
                      )}
                    </div>
                    {shotMsg && <p className="mt-2 text-sm text-brand-light">{shotMsg}</p>}
                  </div>

                  <a
                    href={payment.whatsapp_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary mt-5 w-full !bg-none !bg-green-600 hover:!bg-green-700 !shadow-[0_8px_24px_rgba(34,197,94,0.35)]"
                    onClick={(e) => {
                      if (payment.whatsapp_link && !payment.whatsapp_link.includes("text=") && waText) {
                        e.preventDefault();
                        const num = payment.whatsapp_number.replace(/\D/g, "");
                        window.open(`https://wa.me/${num}?text=${encodeURIComponent(waText)}`, "_blank");
                      }
                    }}
                  >
                    Ya WhatsApp par screenshot bhejein
                  </a>
                </div>
              )}

              {/* Status note */}
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                Aapki access team ki verification ke baad activate hogi — aam tor par chand ghanton mein
                ho jati hai. Activation ke baad Telegram channel ka link aapke dashboard par nazar aayega.
              </div>

              <div className="text-center">
                <Link href="/dashboard" className="text-sm font-semibold text-brand-light hover:underline">
                  Go to Dashboard →
                </Link>
              </div>
            </div>
          )
        )}
      </main>
      <Footer />
    </div>
  );
}
