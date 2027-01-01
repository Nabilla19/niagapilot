'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { LoadingState } from '@/components/shared/LoadingState';

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
    } else if (user.role === 'owner') {
      router.replace('/dashboard');
    } else {
      router.replace('/pos');
    }
  }, [user, isLoading, router]);

  return <LoadingState />;
}