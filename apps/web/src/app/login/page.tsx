'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { login } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      await login({
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
      });
      router.push('/inbox');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Chatiksa</p>
        <h1 className="mt-2 text-3xl">Masuk workspace</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Login tenant untuk mengakses inbox dan agent control plane.
        </p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <label className="block space-y-2">
            <span className="text-sm text-[var(--muted)]">Email</span>
            <input
              name="email"
              type="email"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[#10181c] px-4 py-3 outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm text-[var(--muted)]">Password</span>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              className="w-full rounded-xl border border-[var(--line)] bg-[#10181c] px-4 py-3 outline-none focus:border-[var(--accent)]"
            />
          </label>

          {error ? <p className="text-sm text-red-300">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 font-medium text-[#06221e] disabled:opacity-60"
          >
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>

        <p className="mt-6 text-sm text-[var(--muted)]">
          Belum punya akun?{' '}
          <Link href="/register" className="text-[var(--accent)]">
            Daftar tenant baru
          </Link>
        </p>
      </div>
    </main>
  );
}
