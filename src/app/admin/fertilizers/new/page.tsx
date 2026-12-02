'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { FertilizerForm } from '@/components/admin/FertilizerForm';
import { createFertilizer, fetchStores } from '@/lib/admin/catalog';
import { errorMessage, useAsync } from '@/lib/admin/useAsync';
import { useToast } from '@/components/admin/ui/Toast';
import { LoadState } from '@/components/admin/ui/LoadState';

export default function NewFertilizerPage() {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const { data: stores, loading, error } = useAsync(fetchStores);

  return (
    <>
      <PageHeader
        title="Add fertilizer or soil"
        subtitle="List vermicompost, neem cake, liquid plant food or potting soil on your website."
        breadcrumbs={[{ label: 'Fertilizers & Soil', href: '/admin/fertilizers' }, { label: 'Add fertilizer' }]}
      />
      <LoadState loading={loading} error={error}>
        {stores && (
          <FertilizerForm
            stores={stores}
            saving={saving}
            onSave={async (f, storeId) => {
              setSaving(true);
              try {
                await createFertilizer(f, storeId);
                toast(`“${f.name}” published to your store`);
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
