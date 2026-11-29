'use client';

import React from 'react';
import { api, Empty, ErrorNote, Field, PageHeader, Spinner, SuccessNote } from '@/components/admin/ui';

interface Promo {
  id: string;
  code: string;
  discount_percent: number;
  active: boolean;
  max_uses: number;
  used_count: number;
  created_at: string;
}

export default function AdminPromosPage() {
  const [promos, setPromos] = React.useState<Promo[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [flash, setFlash] = React.useState('');
  const [code, setCode] = React.useState('');
  const [pct, setPct] = React.useState('10');
  const [maxUses, setMaxUses] = React.useState('0');
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const data = await api('/api/admin/promos');
      setPromos(data.promos ?? []);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load promo codes.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFlash('');
    try {
      await api('/api/admin/promos', {
        method: 'POST',
        body: JSON.stringify({ code, discount_percent: Number(pct), max_uses: Number(maxUses) }),
      });
      setFlash(`Promo code ${code.toUpperCase()} ban gaya.`);
      setCode('');
      await load();
    } catch (e: any) {
      setError(e.message ?? 'Promo nahi ban saka.');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (p: Promo) => {
    try {
      await api(`/api/admin/promos/${p.id}`, { method: 'PATCH', body: JSON.stringify({ active: !p.active }) });
      await load();
    } catch (e: any) {
      setError(e.message ?? 'Update fail.');
    }
  };

  const remove = async (p: Promo) => {
    if (!confirm(`Promo code ${p.code} delete kar dein?`)) return;
    try {
      await api(`/api/admin/promos/${p.id}`, { method: 'DELETE' });
      await load();
    } catch (e: any) {
      setError(e.message ?? 'Delete fail.');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader title="Promo Codes" sub="Buyers plans page par code laga kar discount le sakte hain" />
      {flash && <div className="mb-4"><SuccessNote message={flash} /></div>}
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}

      <form onSubmit={create} className="glass mb-6 rounded-2xl p-6">
        <h2 className="mb-4 font-bold text-white">Naya promo code</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Code">
            <input className="input-dark uppercase" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SIGMA10" required />
          </Field>
          <Field label="Discount %">
            <input className="input-dark" type="number" min={1} max={90} value={pct} onChange={(e) => setPct(e.target.value)} required />
          </Field>
          <Field label="Max uses (0 = unlimited)">
            <input className="input-dark" type="number" min={0} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
          </Field>
          <div className="flex items-end">
            <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">
              {saving ? 'Ban raha hai…' : 'Create Code'}
            </button>
          </div>
        </div>
      </form>

      {promos.length === 0 ? (
        <Empty text="Abhi koi promo code nahi hai." />
      ) : (
        <div className="glass overflow-hidden rounded-2xl">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Used</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {promos.map((p) => (
                <tr key={p.id} className="border-b border-white/5">
                  <td className="px-4 py-3 font-mono font-bold text-white">{p.code}</td>
                  <td className="px-4 py-3 text-slate-300">{p.discount_percent}%</td>
                  <td className="px-4 py-3 text-slate-300">
                    {p.used_count}{p.max_uses > 0 ? ` / ${p.max_uses}` : ''}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-slate-400'}`}>
                      {p.active ? 'Active' : 'Off'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => toggle(p)} className="mr-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10">
                      {p.active ? 'Band karein' : 'Chalu karein'}
                    </button>
                    <button onClick={() => remove(p)} className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
