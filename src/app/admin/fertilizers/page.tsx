'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, FlaskConical, Layers, Leaf, PackageX, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formatPaise } from '@/types/database';
import { FERTILIZER_FORMS, FertilizerProduct, computeStockStatus } from '@/lib/admin/productsStorage';
import { deleteProducts, fetchFertilizers } from '@/lib/admin/catalog';
import { errorMessage, useAsync } from '@/lib/admin/useAsync';
import { LoadState } from '@/components/admin/ui/LoadState';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { StatCard } from '@/components/admin/ui/StatCard';
import { Badge, stockTone } from '@/components/admin/ui/Badge';
import { Pagination } from '@/components/admin/ui/Pagination';
import { ConfirmDialog } from '@/components/admin/ui/Modal';
import { EmptyState } from '@/components/admin/ui/EmptyState';
import { useToast } from '@/components/admin/ui/Toast';

const FALLBACK = 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=300&q=80';
const pageSize = 9;

export default function FertilizersPage() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(fetchFertilizers);
  const items: FertilizerProduct[] = data ?? [];
  const [q, setQ] = useState('');
  const [form, setForm] = useState('ALL');
  const [state, setState] = useState<'ALL' | 'active' | 'draft'>('ALL');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<FertilizerProduct | null>(null);

  useEffect(() => setPage(1), [q, form, state]);

  const filtered = useMemo(
    () =>
      items.filter((p) => {
        const t = q.toLowerCase();
        return (
          (!t || p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t) || p.fertilizerType.toLowerCase().includes(t)) &&
          (form === 'ALL' || p.form === form) &&
          (state === 'ALL' || p.status === state)
        );
      }),
    [items, q, form, state]
  );
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <PageHeader
        title="Fertilizers & Soil"
        subtitle="Organic compost, neem cake, liquid boosters and potting mixes for your store."
        actions={<Link href="/admin/fertilizers/new" className="btn btn-primary"><Plus className="h-4 w-4" />Add fertilizer</Link>}
      />

      <LoadState loading={loading} error={error}>
        <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard label="Total items" value={items.length} icon={<FlaskConical className="h-5 w-5" />} />
          <StatCard label="Active" value={items.filter((p) => p.status === 'active').length} icon={<Layers className="h-5 w-5" />} tone="gold" />
          <StatCard label="Low stock" value={items.filter((p) => computeStockStatus(p.stock) === 'Low Stock').length} icon={<AlertTriangle className="h-5 w-5" />} tone="amber" />
          <StatCard label="Out of stock" value={items.filter((p) => p.stock === 0).length} icon={<PackageX className="h-5 w-5" />} tone="red" />
        </div>

        <div className="card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input className="input pl-10" placeholder="Search fertilizer, soil or SKU…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2.5 lg:ml-auto">
              <select className="input !w-auto" value={form} onChange={(e) => setForm(e.target.value)}>
                <option value="ALL">All forms</option>
                {FERTILIZER_FORMS.map((m) => <option key={m}>{m}</option>)}
              </select>
              <div className="flex rounded-xl bg-canvas p-1">
                {(['ALL', 'active', 'draft'] as const).map((s) => (
                  <button key={s} className={`tab !h-8 capitalize ${state === s ? 'tab-active' : ''}`} onClick={() => setState(s)}>
                    {s === 'ALL' ? 'All' : s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<FlaskConical className="h-6 w-6" />}
              title="No fertilizers or soil mixes yet"
              text="Add vermicompost, neem cake, liquid seaweed or potting mix to sell on your website."
              action={<Link href="/admin/fertilizers/new" className="btn btn-primary"><Plus className="h-4 w-4" />Add fertilizer</Link>}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((p) => {
                const st = p.status === 'draft' ? 'Draft' : computeStockStatus(p.stock);
                return (
                  <div key={p.id} className="overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lift">
                    <div className="relative aspect-[16/10] bg-canvas">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt={p.name} className="h-full w-full object-cover" onError={(e) => ((e.target as HTMLImageElement).src = FALLBACK)} />
                      <div className="absolute right-3 top-3"><Badge tone={stockTone(st)}>{st}</Badge></div>
                      {p.organic && (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-brand-900/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          <Leaf className="h-3 w-3" /> Organic
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">{p.fertilizerType}</p>
                      <Link href={`/admin/fertilizers/${p.id}/edit`} className="mt-1 block font-heading text-base font-semibold hover:text-brand-700">{p.name}</Link>
                      <p className="mt-1 text-xs text-ink-500">{p.packSize} · {p.form}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                        <div>
                          <span className="text-base font-bold">{formatPaise(p.pricePaise)}</span>
                          {p.comparePricePaise > p.pricePaise && <span className="ml-1.5 text-xs text-ink-400 line-through">{formatPaise(p.comparePricePaise)}</span>}
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="mr-2 text-xs text-ink-500">{p.stock} left</span>
                          <Link href={`/admin/fertilizers/${p.id}/edit`} className="icon-btn !h-8 !w-8"><Pencil className="h-4 w-4" /></Link>
                          <button className="icon-btn !h-8 !w-8 hover:!bg-rose-50 hover:!text-rose-600" onClick={() => setToDelete(p)}><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Pagination page={page} total={filtered.length} pageSize={pageSize} onChange={setPage} noun="fertilizers" />
        </div>
      </LoadState>

      <ConfirmDialog
        open={!!toDelete}
        title="Remove fertilizer?"
        message={<>This will delete <b>{toDelete?.name}</b> from your store.</>}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await deleteProducts([toDelete.id]);
            toast(`Removed “${toDelete.name}”`, 'info');
            await reload();
          } catch (e) {
            toast(errorMessage(e), 'error');
          }
          setToDelete(null);
        }}
      />
    </>
  );
}
