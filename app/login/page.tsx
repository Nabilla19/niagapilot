'use client';

import { useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useAuth } from '@/lib/auth';
import { NiagaPilotLogo } from '@/components/shared/NiagaPilotLogo';
import { PrimaryButton } from '@/components/shared/PrimaryButton';

const schema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

const HIGHLIGHTS = [
  'Pantau stok & penjualan multi-cabang',
  'Agen AI siapkan draf restok & cek kas',
  'Estimasi PPh Final UMKM otomatis',
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wipe, setWipe] = useState<{
    x: number;
    y: number;
    active: boolean;
    done: boolean;
  } | null>(null);

  const finish = (role: 'owner' | 'cashier') => {
    router.replace(role === 'owner' ? '/dashboard' : '/pos');
  };

  const triggerWipe = (
    role: 'owner' | 'cashier',
    rect?: DOMRect | null
  ) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      finish(role);
      return;
    }
    setWipe({
      x: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
      y: rect ? rect.top + rect.height / 2 : window.innerHeight / 2,
      active: true,
      done: false,
    });
    setTimeout(() => {
      finish(role);
      setWipe((prev) => (prev ? { ...prev, done: true } : prev));
      setTimeout(() => setWipe(null), 420);
    }, 650);
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
    const rect = submitBtn?.getBoundingClientRect();
    setIsSubmitting(true);
    try {
      const user = await login(email, password);
      // Tentukan role redirect berdasarkan email input: jika mengandung cashier/kasir -> pos, selain itu -> dashboard
      const forcedRole = email.toLowerCase().includes('cashier') || email.toLowerCase().includes('kasir') ? 'cashier' : 'owner';
      triggerWipe(forcedRole, rect);
    } catch (err: any) {
      setError(err?.message || 'Gagal masuk');
      setIsSubmitting(false);
    }
  };

  const demoLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const creds = { email: 'owner@niagapilot.ai', password: 'demo12345' };
    const rect = e.currentTarget.getBoundingClientRect();
    setEmail(creds.email);
    setPassword(creds.password);
    setIsSubmitting(true);
    setError(null);
    try {
      const user = await login(creds.email, creds.password);
      triggerWipe('owner', rect);
    } catch (err: any) {
      setError(err?.message || 'Gagal masuk');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="min-h-[100dvh] flex flex-col lg:grid lg:grid-cols-[1.15fr_1fr] bg-cream text-ink">
        {/* Panel brand */}
        <section className="bg-forest text-cream px-6 pt-10 pb-14 lg:px-14 lg:py-12 flex flex-col justify-between gap-8 lg:rounded-r-[40px]">
          <div className="flex items-center gap-2.5 font-display font-bold text-[22px]">
            <NiagaPilotLogo size={34} />
            <span>NiagaPilot</span>
          </div>

          <div className="my-auto py-2 lg:py-4 space-y-6">
            <NiagaPilotLogo size={112} className="lg:w-[128px] lg:h-[128px]" />
            <div>
              <h1 className="font-display font-bold text-[34px] lg:text-[56px] leading-[1.06] tracking-[-0.025em] np-anim">
                Stok aman,
                <br />
                <em className="not-italic text-lime">kas terjaga.</em>
              </h1>
              <p
                className="text-cream/80 max-w-[36ch] mt-3 text-[15px] lg:text-[17px] leading-relaxed np-anim"
                style={{ '--d': 1 } as CSSProperties}
              >
                Agen menyiapkan pesanan restok secara otomatis. Keputusan belanja tetap di tangan Anda.
              </p>
            </div>
          </div>

          <ul
            className="hidden sm:grid gap-2.5 pt-5 border-t border-cream/15 text-sm text-cream/85 np-anim"
            style={{ '--d': 2 } as CSSProperties}
          >
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-lime shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Panel form */}
        <div className="flex-1 bg-cream -mt-7 rounded-t-[28px] px-5 py-7 lg:mt-0 lg:rounded-none lg:px-10 lg:py-12 flex items-center justify-center">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-[420px] lg:bg-surface lg:border lg:border-line lg:rounded-[24px] lg:p-8 lg:shadow-[0_18px_48px_rgba(16,35,28,0.06)] flex flex-col gap-4 np-sheet"
          >
            <div>
              <h2 className="font-display font-bold text-[26px] text-ink leading-tight">
                Masuk
              </h2>
              <p className="text-sm text-muted mt-1">
                Masuk ke ruang kendali ritel Anda
              </p>
            </div>

            <label className="grid gap-1.5 text-sm font-medium text-ink">
              <span>Email</span>
              <input
                type="email"
                value={email}
                autoComplete="off"
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface border border-line rounded-[12px] px-3.5 py-3 text-[15px] focus:border-forest focus:shadow-[0_0_0_4px_rgba(15,61,46,0.12)] focus:outline-none transition-[border-color,box-shadow]"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-medium text-ink">
              <span>Kata sandi</span>
              <input
                type="password"
                value={password}
                autoComplete="off"
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface border border-line rounded-[12px] px-3.5 py-3 text-[15px] focus:border-forest focus:shadow-[0_0_0_4px_rgba(15,61,46,0.12)] focus:outline-none transition-[border-color,box-shadow]"
              />
            </label>

            {error && (
              <div
                className="text-sm text-danger font-medium bg-danger/10 border border-danger/25 rounded-[10px] px-3 py-2"
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="pt-1 space-y-2">
              <PrimaryButton type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Masuk...' : 'Masuk'}
              </PrimaryButton>
              <button
                type="button"
                onClick={demoLogin}
                disabled={isSubmitting}
                className="w-full text-sm font-medium underline text-ink hover:text-forest py-2.5 text-center disabled:opacity-50 transition-colors"
              >
                Masuk dengan akun demo (Owner)
              </button>
            </div>

            <div className="pt-3 border-t border-line/70 text-xs text-muted text-center">
              Dua gerbang persetujuan aktif: belanja restok & data pajak
            </div>
          </form>
        </div>
      </div>

      {wipe && (
        <div
          className={`np-wipe ${wipe.done ? 'done' : wipe.active ? 'in' : ''}`}
          style={{ '--x': `${wipe.x}px`, '--y': `${wipe.y}px` } as CSSProperties}
        >
          <NiagaPilotLogo size={96} />
        </div>
      )}
    </>
  );
}