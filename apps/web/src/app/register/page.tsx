'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { register } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      await register({
        name: String(form.get('name') ?? ''),
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
        tenantName: String(form.get('tenantName') ?? ''),
        workspaceName: String(form.get('workspaceName') ?? '') || undefined,
      });
      router.push('/inbox');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Register failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto w-full max-w-lg rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Chatiksa</p>
        <h1 className="mt-2 text-3xl">Buat tenant</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Satu langkah: user owner + tenant + workspace default.
        </p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <label className="block space-y-2">
            <span className="text-sm text-[var(--muted)]">Nama Anda</span>
            <input
              name="name"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[#10181c] px-4 py-3 outline-none focus:border-[var(--accent)]"
            />
          </label>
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
          <label className="block space-y-2">
            <span className="text-sm text-[var(--muted)]">Nama perusahaan / tenant</span>
            <input
              name="tenantName"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[#10181c] px-4 py-3 outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm text-[var(--muted)]">Nama workspace (opsional)</span>
            <input
              name="workspaceName"
              placeholder="Default"
              className="w-full rounded-xl border border-[var(--line)] bg-[#10181c] px-4 py-3 outline-none focus:border-[var(--accent)]"
            />
          </label>

          {error ? <p className="text-sm text-red-300">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 font-medium text-[#06221e] disabled:opacity-60"
          >
            {loading ? 'Membuat...' : 'Buat akun & tenant'}
          </button>
        </form>

        <p className="mt-6 text-sm text-[var(--muted)]">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-[var(--accent)]">
            Masuk
          </Link>
        </p>
      </div>
    </main>
  );
}
