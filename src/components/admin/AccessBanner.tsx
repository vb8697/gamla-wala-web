'use client';

import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { fetchIsAdmin } from '@/lib/admin/catalog';
import { createClient } from '@/utils/supabase/client';

export function AccessBanner() {
  const [role, setRole] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const check = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const r = await fetchIsAdmin(data.user);
        setEmail(data.user?.email ?? null);
        setRole(r);
      } catch {
        setRole(null);
      }
    };
    check();
    const { data } = supabase.auth.onAuthStateChange(() => check());
    return () => data.subscription.unsubscribe();
  }, []);

  if (!role || role === 'admin') return null;
  return (
    <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800">
      <Lock className="h-4 w-4 flex-shrink-0" />
      <span>
        {role === 'anon'
          ? 'Admin authentication required.'
          : `Access denied${email ? ` (${email})` : ''}: only authorized admin accounts can access this portal.`}
      </span>
    </div>
  );
}
