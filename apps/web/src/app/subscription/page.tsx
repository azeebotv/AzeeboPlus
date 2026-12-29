'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function SubscriptionIndexPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace('/auth/login?redirect=/subscription');
      return;
    }
    router.replace('/wallet/subscription-plans');
  }, [isAuthenticated, isLoading, router]);

  return null;
}
