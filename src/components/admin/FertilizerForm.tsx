'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, FlaskConical, Leaf, Save, ShieldCheck, Wand2 } from 'lucide-react';
import {
  FERTILIZER_FORMS,
  FERTILIZER_FREQUENCIES,
  FERTILIZER_PACK_SIZES,
  FERTILIZER_PRESETS,
  FERTILIZER_TYPES,
  FertilizerProduct,
  generateFertilizerSku,
} from '@/lib/admin/productsStorage';
import { formatPaise } from '@/types/database';
import type { DbStore } from '@/lib/admin/catalog';
import { Card, Field, Toggle } from '@/components/admin/ui/Field';
import { ImageUploader } from '@/components/admin/ui/ImageUploader';

type Payload = Omit<FertilizerProduct, 'id' | 'createdAt'>;

export function FertilizerForm({
  initial,
  stores,
  saving,
  onSave,
}: {
  initial?: FertilizerProduct | null;
  stores: DbStore[];
  saving?: boolean;
  onSave: (p: Payload, storeId: string) => void;
}) {
  const [storeId, setStoreId] = useState<string>(initial?.storeId ?? stores[0]?.id ?? '');
  useEffect(() => {
    if (!storeId && stores[0]?.id) setStoreId(stores[0].id);
  }, [storeId, stores]);

  const [name, setName] = useState(initial?.name ?? '');
  const [fertilizerType, setFertilizerType] = useState<string>(initial?.fertilizerType ?? FERTILIZER_TYPES[0]);
  const [form, setForm] = useState<string>(initial?.form ?? FERTILIZER_FORMS[0]);
  const [packSize, setPackSize] = useState<string>(initial?.packSize ?? FERTILIZER_PACK_SIZES[4]);
  const [npkRatio, setNpkRatio] = useState(initial?.npkRatio ?? '');
  const [frequency, setFrequency] = useState<string>(initial?.applicationFrequency ?? FERTILIZER_FREQUENCIES[0]);
  const [dosage, setDosage] = useState(initial?.dosage ?? '');
  const [suitableFor, setSuitableFor] = useState(initial?.suitableFor ?? 'All Indoor, Outdoor & Flowering Plants');
  const [weight, setWeight] = useState(initial?.weightKg ? String(initial.weightKg) : '');
  const [organic, setOrganic] = useState(initial?.organic ?? true);
  const [petSafe, setPetSafe] = useState(initial?.petSafe ?? true);
  const [sku, setSku] = useState(initial?.sku ?? '');
  const [images, setImages] = useState<string[]>(initial?.images?.length ? initial.images : initial?.image ? [initial.image] : []);

  const [price, setPrice] = useState(initial ? String(initial.pricePaise / 100) : '');
  const [compare, setCompare] = useState(initial?.comparePricePaise ? String(initial.comparePricePaise / 100) : '');
  const [stock, setStock] = useState(initial ? String(initial.stock) : '35');
  const [threshold, setThreshold] = useState(String(initial?.lowStockThreshold ?? 10));
  const [active, setActive] = useState(initial ? initial.status === 'active' : true);

  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const priceNum = parseFloat(price);
  const compareNum = parseFloat(compare);
  const discount = !isNaN(priceNum) && !isNaN(compareNum) && compareNum > priceNum ? Math.round(((compareNum - priceNum) / compareNum) * 100) : null;

  const applyPreset = (idx: number) => {
    const p = FERTILIZER_PRESETS[idx];
    if (!p) return;
    setName(p.name);
    setFertilizerType(p.fertilizerType);
    setForm(p.form);
    setPackSize(p.packSize);
    setWeight(p.weightKg ? String(p.weightKg) : '');
    setNpkRatio(p.npkRatio);
    setFrequency(p.applicationFrequency);
    setDosage(p.dosage);
    setOrganic(p.organic);
    setPetSafe(p.petSafe);
    setSuitableFor(p.suitableFor);
    setPrice(String(p.suggestedPriceInr));
    setCompare(String(p.suggestedCompareInr));
    setShortDescription(p.shortDescription);
    setDescription(p.description);
    if (images.length === 0) setImages([p.url]);
  };

  const validate = () => {
    const targetStoreId = storeId || stores[0]?.id;
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Fertilizer or soil name is required';
    if (isNaN(priceNum) || priceNum <= 0) e.price = 'Enter a valid selling price';
    if (compare && !isNaN(compareNum) && compareNum < priceNum) e.compare = 'Compare-at price should be higher than selling price';
    const s = parseInt(stock, 10);
    if (isNaN(s) || s < 0) e.stock = 'Enter a valid stock quantity';
    if (!targetStoreId) e.store = 'Choose a store for this stock';
    if (images.length === 0) e.images = 'Upload at least one photo';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetStoreId = storeId || stores[0]?.id || '';
    const effectiveShortDesc = (shortDescription.trim() || description.trim().slice(0, 150)).slice(0, 160);

    onSave({
      name: name.trim(),
      fertilizerType,
      form,
      packSize,
      npkRatio: npkRatio.trim() || undefined,
      applicationFrequency: frequency,
      dosage: dosage.trim() || undefined,
      organic,
      petSafe,
      suitableFor: suitableFor.trim() || undefined,
      weightKg: parseFloat(weight) || undefined,
      sku: sku.trim() || generateFertilizerSku(name, packSize),
      pricePaise: Math.round(priceNum * 100),
      comparePricePaise: compare && !isNaN(compareNum) ? Math.round(compareNum * 100) : Math.round(priceNum * 100),
      stock: parseInt(stock, 10) || 0,
      lowStockThreshold: parseInt(threshold, 10) || 10,
      image: images[0],
      images,
      status: active ? 'active' : 'draft',
      shortDescription: effectiveShortDesc,
      description: description.trim(),
    }, targetStoreId);
  };

  return (
    <form onSubmit={submit} noValidate>
      {Object.keys(errors).length > 0 && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-[13px] text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <div>
            <b>Please fix the highlighted fields</b>
            <ul className="mt-1 list-disc pl-4 text-xs">{Object.values(errors).map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {!initial && (
            <div className="flex flex-col gap-3 rounded-2xl border border-gold-200 bg-gradient-to-r from-gold-50 to-white p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-100 text-gold-600"><Wand2 className="h-5 w-5" /></span>
                <div>
                  <p className="text-[13px] font-semibold">Quick-fill from a fertilizer template</p>
                  <p className="text-xs text-ink-500">Pre-fills dosage, NPK, pricing and description. You can edit everything.</p>
                </div>
              </div>
              <select className="input sm:ml-auto sm:w-64" defaultValue="" onChange={(e) => e.target.value !== '' && applyPreset(Number(e.target.value))}>
                <option value="" disabled>Choose a fertilizer preset…</option>
                {FERTILIZER_PRESETS.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}
              </select>
            </div>
          )}

          <Card title="Photos" subtitle="Upload bag/bottle photos and crop them cleanly. The first photo is the cover.">
            <ImageUploader images={images} onChange={setImages} error={errors.images} />
          </Card>

          <Card title="Basic information">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Fertilizer / soil name" required error={errors.name} className="sm:col-span-2">
                <input className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Organic Vermicompost (3 kg)" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Category type">
                <select className="input" value={fertilizerType} onChange={(e) => setFertilizerType(e.target.value)}>
                  {FERTILIZER_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Physical form">
                <select className="input" value={form} onChange={(e) => setForm(e.target.value)}>
                  {FERTILIZER_FORMS.map((f) => <option key={f}>{f}</option>)}
                </select>
              </Field>
              <Field label="Pack size / volume">
                <select className="input" value={packSize} onChange={(e) => setPackSize(e.target.value)}>
                  {FERTILIZER_PACK_SIZES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Shipping weight (kg)">
                <input type="number" min="0" step="0.1" className="input" placeholder="1.0" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </Field>
              <Field label="NPK / Nutrient composition" hint="e.g. 19:19:19, 4:1:2, or Organic Humus">
                <input className="input" placeholder="e.g. 1.5 : 0.8 : 1.2 + Humus" value={npkRatio} onChange={(e) => setNpkRatio(e.target.value)} />
              </Field>
              <Field label="Application frequency">
                <select className="input" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                  {FERTILIZER_FREQUENCIES.map((f) => <option key={f}>{f}</option>)}
                </select>
              </Field>
            </div>
          </Card>

          <Card title="Pricing & inventory">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Field label="Selling price (₹)" required error={errors.price}>
                <input type="number" min="0" className={`input ${errors.price ? 'input-error' : ''}`} placeholder="199" value={price} onChange={(e) => setPrice(e.target.value)} />
              </Field>
              <Field label="Compare-at price (₹)" error={errors.compare} hint={discount ? `Shows ${discount}% off` : 'Optional'}>
                <input type="number" min="0" className={`input ${errors.compare ? 'input-error' : ''}`} placeholder="249" value={compare} onChange={(e) => setCompare(e.target.value)} />
              </Field>
              <Field label="SKU" hint="Auto-generated if left blank">
                <input className="input font-mono text-xs" placeholder="GW-FRT-VER-3KG" value={sku} onChange={(e) => setSku(e.target.value)} />
              </Field>
              <Field label="Store" required error={errors.store}>
                <select className="input" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
                  {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Stock quantity" required error={errors.stock}>
                <input type="number" min="0" className={`input ${errors.stock ? 'input-error' : ''}`} value={stock} onChange={(e) => setStock(e.target.value)} />
              </Field>
              <Field label="Low stock alert">
                <input type="number" min="0" className="input" value={threshold} onChange={(e) => setThreshold(e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card title="Usage & description">
            <div className="space-y-4">
              <Field label="Best suited for">
                <input className="input" placeholder="e.g. All Indoor, Outdoor & Flowering Plants" value={suitableFor} onChange={(e) => setSuitableFor(e.target.value)} />
              </Field>
              <Field label="Dosage / how to apply" hint="Shown on the website under Fertilizer & Application Guide">
                <input className="input" placeholder="e.g. Mix 2 tbsp in topsoil once every 15 days and water gently." value={dosage} onChange={(e) => setDosage(e.target.value)} />
              </Field>
              <Field label="Short summary" hint={`${shortDescription.length}/160 characters`}>
                <textarea rows={2} maxLength={160} className="input" placeholder="One or two lines shown on shop cards" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
              </Field>
              <Field label="Detailed description">
                <textarea rows={4} className="input" placeholder="Describe ingredients, benefits, and soil impact…" value={description} onChange={(e) => setDescription(e.target.value)} />
              </Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="card card-pad space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
              <FlaskConical className="h-3.5 w-3.5" /> Soil &amp; Plant Nutrition
            </span>
            <Toggle checked={active} onChange={setActive} label="Visible in storefront" desc="Turn off to keep this item as a draft" />
            <Toggle checked={organic} onChange={setOrganic} label="100% Organic" desc="Tag as chemical-free natural nutrition" />
            <Toggle checked={petSafe} onChange={setPetSafe} label="Pet & child safe" desc="Non-toxic around curious pets" />
            <div className="space-y-2 pt-2">
              <button type="submit" disabled={saving} className="btn btn-primary w-full !h-11">
                <Save className="h-4 w-4" />{saving ? 'Saving…' : initial ? 'Save changes' : 'Publish fertilizer'}
              </button>
              <Link href="/admin/fertilizers" className="btn btn-secondary w-full">Cancel</Link>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-line bg-canvas/60 px-5 py-3 text-xs font-semibold text-ink-500">Live card preview</div>
            <div className="p-4">
              <div className="aspect-square overflow-hidden rounded-xl bg-canvas">
                {images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={images[0]} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-ink-300"><Leaf className="h-10 w-10" /></div>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-ink-500">
                {organic && <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700"><Leaf className="h-3 w-3" /> Organic</span>}
                {petSafe && <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700"><ShieldCheck className="h-3 w-3" /> Pet Safe</span>}
              </div>
              <p className="mt-2 font-heading text-base font-semibold">{name || 'Fertilizer name'}</p>
              <p className="text-xs text-ink-500">{packSize} · {form}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-base font-bold text-brand-800">{!isNaN(priceNum) && priceNum > 0 ? formatPaise(Math.round(priceNum * 100)) : '₹—'}</span>
                {discount && <span className="text-xs text-ink-400 line-through">{formatPaise(Math.round(compareNum * 100))}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
