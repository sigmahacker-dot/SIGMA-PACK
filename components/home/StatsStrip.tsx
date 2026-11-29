// Stats strip below the hero — the pack's real numbers, as stated by the owner:
// 1100+ tools & resources, 145+ members, 1M+ data shared, 1 year running.

export default function StatsStrip() {
  const items = [
    { value: "1100+", label: "Tools & Resources" },
    { value: "145+", label: "Channel Members" },
    { value: "1M+", label: "Data Shared" },
    { value: "1 Year", label: "Running Successfully" },
  ];

  return (
    <section className="reveal mx-auto max-w-6xl px-4 py-10">
      <div className="glass grid grid-cols-2 gap-4 rounded-3xl p-6 sm:grid-cols-4 sm:p-8">
        {items.map((it) => (
          <div key={it.label} className="text-center">
            <div className="text-3xl font-extrabold text-gradient-orange sm:text-4xl">{it.value}</div>
            <div className="mt-1 text-sm text-slate-400">{it.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
