'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/features/auth/auth-context';
import { OrderHistoryList } from '@/components/OrderHistoryList';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { ChevronRight, Package, Lock } from 'lucide-react';

export default function OrdersPage() {
  const { profile, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-forest-800 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-forest-800/60">
        <Link href="/" className="hover:text-forest-900">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-forest-950 font-semibold">My Orders &amp; Status</span>
      </nav>

      {!profile ? (
        <div className="bg-white rounded-3xl border border-forest-800/15 shadow-sm p-8 sm:p-10 text-center max-w-md mx-auto space-y-5">
          <div className="w-14 h-14 rounded-full bg-cream-100 flex items-center justify-center mx-auto text-forest-800">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-heading font-medium text-forest-950">
              Sign in to View Orders
            </h1>
            <p className="text-xs sm:text-sm text-forest-900/70">
              Sign in with Google to see your live nursery order status and delivery updates.
            </p>
          </div>
          <GoogleSignInButton variant="checkout" redirectPath="/orders" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3 border-b border-forest-800/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-forest-900 text-sage-300 flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-heading font-medium text-forest-950">
                  Order Status
                </h1>
                <p className="text-xs text-forest-800/70">
                  Signed in as {profile.fullName}
                </p>
              </div>
            </div>
            <Link
              href="/profile"
              className="text-xs font-semibold text-forest-800 hover:text-forest-950 underline"
            >
              My Profile
            </Link>
          </div>

          <OrderHistoryList userId={profile.id} isDemo={profile.isDemo} />
        </div>
      )}
    </div>
  );
}
