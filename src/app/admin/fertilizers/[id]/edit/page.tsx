'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { FertilizerForm } from '@/components/admin/FertilizerForm';
import { fetchFertilizer, fetchStores, updateFertilizer } from '@/lib/admin/catalog';
import { errorMessage, useAsync } from '@/lib/admin/useAsync';
import { useToast } from '@/components/admin/ui/Toast';
import { LoadState } from '@/components/admin/ui/LoadState';

export default function EditFertilizerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const { data, loading, error } = useAsync(async () => ({
    fertilizer: await fetchFertilizer(id),
    stores: await fetchStores(),
  }), [id]);
  const fertilizer = data?.fertilizer;

  return (
    <>
      <PageHeader
        title={fertilizer ? `Edit ${fertilizer.name}` : 'Edit fertilizer'}
        subtitle={fertilizer ? `SKU ${fertilizer.sku}` : undefined}
        breadcrumbs={[{ label: 'Fertilizers & Soil', href: '/admin/fertilizers' }, { label: 'Edit' }]}
      />
      <LoadState loading={loading} error={error}>
        {data && !fertilizer && <div className="card card-pad text-sm text-ink-500">This fertilizer could not be found.</div>}
        {data && fertilizer && (
          <FertilizerForm
            initial={fertilizer}
            stores={data.stores}
            saving={saving}
            onSave={async (f, storeId) => {
              setSaving(true);
              try {
                await updateFertilizer(fertilizer, f, storeId);
                toast(`“${f.name}” updated`);
                router.push('/admin/fertilizers');
              } catch (e) {
                toast(errorMessage(e), 'error');
                setSaving(false);
              }
            }}
          />
        )}
      </LoadState>
    </>
  );
}
