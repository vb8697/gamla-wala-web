'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2, Lock, LogOut, ShieldCheck, Sprout } from 'lucide-react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AccessBanner } from '@/components/admin/AccessBanner';
import { OrderNotificationsProvider } from '@/components/admin/OrderNotificationsProvider';
import { GoogleSignInButton } from '@/components/admin/AdminGoogleSignInButton';
import { fetchIsAdmin } from '@/lib/admin/catalog';
import { createClient } from '@/utils/supabase/client';

type AdminRole = 'loading' | 'admin' | 'none' | 'anon';

interface AdminShellProps {
  children: React.ReactNode;
  initialRole?: AdminRole;
  initialEmail?: string | null;
  initialUserId?: string | null;
}

export function AdminShell({
  children,
  initialRole = 'loading',
  initialEmail = null,
  initialUserId = null,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [role, setRole] = useState<AdminRole>(initialRole);
  const [email, setEmail] = useState<string | null>(initialEmail);
  const [userId, setUserId] = useState<string | null>(initialUserId);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => setDrawerOpen(false), [pathname]);

  useEffect(() => {
    setRole(initialRole);
    setEmail(initialEmail);
    setUserId(initialUserId);
  }, [initialRole, initialEmail, initialUserId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlError = params.get('auth_error');
    if (urlError) {
      setAuthError(urlError);
    }

    const supabase = createClient();
    let active = true;
    let checkSeq = 0;

    const check = async () => {
      const seq = ++checkSeq;
      let currentUser: { id: string; email?: string | null } | null = null;
      try {
        const { data, error: userErr } = await supabase.auth.getUser();
        if (userErr && userErr.name !== 'AuthSessionMissingError') {
          throw userErr;
        }
        currentUser = data.user ?? null;
        if (!active || seq !== checkSeq) return;
        setEmail(currentUser?.email ?? null);
        setUserId(currentUser?.id ?? null);

        if (!currentUser) {
          setRole('anon');
          return;
        }

        const r = await fetchIsAdmin(currentUser);
        if (!active || seq !== checkSeq) return;
        setRole(r);
        if (r === 'admin') {
          setAuthError(null);
          if (initialRole !== 'admin') {
            router.refresh();
          }
        }
      } catch (err: any) {
        if (!active || seq !== checkSeq) return;
        setAuthError(err?.message || 'Unable to verify admin access.');
        setRole(currentUser ? 'none' : 'anon');
      }
    };

    check();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== 'INITIAL_SESSION') {
        check();
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [initialRole, router]);

  if (role === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-6 py-4 shadow-card">
          <Loader2 className="h-5 w-5 animate-spin text-brand-700" />
          <span className="text-sm font-semibold text-ink-800">Checking admin access…</span>
        </div>
      </div>
    );
  }

  if (role === 'anon') {
    return (
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="bg-hero relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
          <div className="bg-dots pointer-events-none absolute inset-0" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700">
              <Sprout className="h-5 w-5" />
            </span>
            <span className="font-heading text-2xl font-semibold">
              Gamla<span className="text-gold-300">Wala</span>
            </span>
          </div>
          <div className="relative max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Har Ghar Hariyali</p>
            <h2 className="mt-3 text-4xl font-semibold leading-tight text-white">Run your nursery with calm, clarity and care.</h2>
            <p className="mt-4 text-brand-100/80">Manage plants, gamlas, fertilizers, orders and deliveries from one workspace.</p>
          </div>
          <p className="relative text-xs text-brand-100/60">© GamlaWala · Admin Studio</p>
        </div>

        <div className="flex items-center justify-center bg-canvas p-6">
          <div className="w-full max-w-sm">
            <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-brand-800">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to GamlaWala Store
            </Link>
            <h1 className="text-3xl font-semibold">Admin Studio</h1>
            <p className="mt-2 text-[13.5px] text-ink-500">Sign in with your authorized admin Google account to open the dashboard.</p>
            {authError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-left text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-bold">Sign-in error</p>
                  <p className="mt-0.5 break-words">{authError}</p>
                </div>
              </div>
            )}
            <div className="mt-7">
              <GoogleSignInButton label="Continue with Google" className="!h-12 w-full !text-[13px]" />
            </div>
            <p className="mt-8 flex items-center gap-2 text-xs text-ink-400">
              <ShieldCheck className="h-4 w-4 text-brand-600" /> Secured with Supabase OAuth 2.0
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (role === 'none' || role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="card card-pad w-full max-w-md text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold">Admin Access Required</h1>
          <p className="mt-2 text-[13.5px] text-ink-500">
            Signed in as <b>{email ?? 'this account'}</b>, which is not an authorized{' '}
            <code className="rounded bg-canvas px-1.5 py-0.5 text-xs">admin</code> in{' '}
            <code className="rounded bg-canvas px-1.5 py-0.5 text-xs">public.user_roles</code>. Only admins can access this portal.
          </p>
          {authError && (
            <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 break-words">
              {authError}
            </p>
          )}
          {userId && (
            <p className="mt-3 rounded-xl bg-canvas px-3 py-2 font-mono text-[11px] text-ink-600 break-all">
              User ID: {userId}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link href="/" className="btn btn-secondary">
              <ArrowLeft className="h-4 w-4" /> Back to Website
            </Link>
            <button
              type="button"
              onClick={async () => {
                await createClient().auth.signOut();
                setAuthError(null);
                setEmail(null);
                setUserId(null);
                setRole('anon');
              }}
              className="btn btn-primary"
            >
              <LogOut className="h-4 w-4" /> Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <OrderNotificationsProvider>
      <div className="flex min-h-screen w-full">
        {/* Desktop sidebar */}
        <div className="sticky top-0 hidden h-screen w-[272px] flex-shrink-0 lg:block">
          <AdminSidebar />
        </div>

        {/* Mobile drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <div className="absolute inset-0 animate-fadeIn bg-brand-950/50 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-[272px] animate-drawerIn">
              <AdminSidebar />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader onMenu={() => setDrawerOpen(true)} />
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-7 sm:px-6 lg:px-9 lg:py-9">
            <AccessBanner />
            {children}
          </main>
        </div>
      </div>
    </OrderNotificationsProvider>
  );
}
