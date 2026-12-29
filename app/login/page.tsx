'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useAuth } from '@/lib/auth';
import { PageHeader } from '@/components/shared/PageHeader';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { SecondaryButton } from '@/components/shared/SecondaryButton';
import { ErrorState } from '@/components/shared/ErrorState';

const schema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setIsSubmitting(true);
    try {
      const user = await login(email, password);
      router.replace(user.role === 'owner' ? '/dashboard' : '/pos');
    } catch (err: any) {
      setError(err?.message || 'Gagal masuk');
    } finally {
      setIsSubmitting(false);
    }
  };

  const demoLogin = async (role: 'owner' | 'cashier') => {
    const creds =
      role === 'owner'
        ? { email: 'owner@demo.test', password: 'demo1234' }
        : { email: 'cashier@demo.test', password: 'demo1234' };
    setEmail(creds.email);
    setPassword(creds.password);
    setIsSubmitting(true);
    setError(null);
    try {
      const user = await login(creds.email, creds.password);
      router.replace(user.role === 'owner' ? '/dashboard' : '/pos');
    } catch (err: any) {
      setError(err?.message || 'Gagal masuk');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[400px] mx-auto mt-12">
      <PageHeader title="Masuk" />
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-line rounded"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Kata sandi</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-line rounded"
          />
        </div>
        {error && <ErrorState message={error} />}
        <PrimaryButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Masuk...' : 'Masuk'}
        </PrimaryButton>
        <div className="grid grid-cols-2 gap-2">
          <SecondaryButton onClick={() => demoLogin('owner')} disabled={isSubmitting}>
            Demo pemilik
          </SecondaryButton>
          <SecondaryButton onClick={() => demoLogin('cashier')} disabled={isSubmitting}>
            Demo kasir
          </SecondaryButton>
        </div>
      </form>
    </div>
  );
}
