'use client';

import React from 'react';
import { api, Empty, ErrorNote, PageHeader, Spinner } from '@/components/admin/ui';

interface Review {
  id: string;
  name: string;
  rating: number;
  text: string;
  status: string;
  created_at: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = React.useState<Review[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const load = React.useCallback(async () => {
    try {
      const data = await api('/api/admin/reviews');
      setReviews(data.reviews ?? []);
    } catch (e: any) {
      setError(e.message ?? 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (r: Review, status: string) => {
    try {
      await api(`/api/admin/reviews/${r.id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      await load();
    } catch (e: any) {
      setError(e.message ?? 'Update fail.');
    }
  };

  const remove = async (r: Review) => {
    if (!confirm(`${r.name} ka review delete kar dein?`)) return;
    try {
      await api(`/api/admin/reviews/${r.id}`, { method: 'DELETE' });
      await load();
    } catch (e: any) {
      setError(e.message ?? 'Delete fail.');
    }
  };

  if (loading) return <Spinner />;

  const pending = reviews.filter((r) => r.status === 'pending').length;

  return (
    <div>
      <PageHeader title="Reviews" sub={`${reviews.length} total — ${pending} approval ke muntazir`} />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}

      {reviews.length === 0 ? (
        <Empty text="Abhi koi review nahi aaya." />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="glass rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white">{r.name}</span>
                  <span className="text-sm text-amber-400">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${r.status === 'approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                    {r.status === 'approved' ? 'Live' : 'Pending'}
                  </span>
                </div>
                <span className="text-xs text-slate-500">{new Date(r.created_at).toLocaleString('en-PK')}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{r.text}</p>
              <div className="mt-3 flex gap-2">
                {r.status !== 'approved' ? (
                  <button onClick={() => setStatus(r, 'approved')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500">
                    Approve — site par lagayein
                  </button>
                ) : (
                  <button onClick={() => setStatus(r, 'pending')} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10">
                    Hide karein
                  </button>
                )}
                <button onClick={() => remove(r)} className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
