import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './admin.css';
import { AdminShell } from '@/components/admin/AdminShell';
import { ToastProvider } from '@/components/admin/ui/Toast';
import { createClient } from '@/utils/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'GamlaWala Admin — Nursery & Order Management',
  description: 'Operations management portal for GamlaWala botanical e-commerce.',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let initialRole: 'admin' | 'none' | 'anon' = 'anon';
  if (user) {
    const { data: isAdmin } = await supabase.rpc('is_admin');
    initialRole = isAdmin === true ? 'admin' : 'none';
  }

  return (
    <div className="admin-root">
      <ToastProvider>
        <AdminShell initialRole={initialRole} initialEmail={user?.email ?? null} initialUserId={user?.id ?? null}>
          {initialRole === 'admin' ? children : null}
        </AdminShell>
      </ToastProvider>
    </div>
  );
}
