'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthMeResponse } from '@chatiksa/shared';
import { getMe, logout, selectWorkspace } from '@/lib/api';

const mockConversations = [
  {
    id: '1',
    name: 'Rina Putri',
    channel: 'WhatsApp',
    preview: 'Bisa cek ongkir ke Bandung?',
    status: 'bot',
  },
  {
    id: '2',
    name: 'PT Surya Makmur',
    channel: 'WhatsApp',
    preview: 'Invoice belum masuk, mohon bantu.',
    status: 'human',
  },
  {
    id: '3',
    name: 'Andi Wijaya',
    channel: 'WhatsApp',
    preview: 'Mau reschedule booking besok.',
    status: 'bot',
  },
];

export default function InboxPage() {
  const router = useRouter();
  const [me, setMe] = useState<AuthMeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMe()
      .then(setMe)
      .catch(() => {
        router.replace('/login');
      });
  }, [router]);

  async function onLogout() {
    await logout();
    router.replace('/login');
  }

  async function onSelectWorkspace(workspaceId: string) {
    try {
      const next = await selectWorkspace(workspaceId);
      setMe(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal ganti workspace');
    }
  }

  if (!me) {
    return (
      <main className="grid min-h-screen place-items-center text-[var(--muted)]">
        Memuat session...
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="mx-auto mb-4 flex max-w-7xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] px-5 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">Chatiksa</p>
          <p className="text-sm text-[var(--muted)]">
            {me.user.name} · {me.workspace?.tenantName ?? 'No tenant'} /{' '}
            {me.workspace?.name ?? 'No workspace'} ({me.workspace?.role})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="rounded-xl border border-[var(--line)] bg-[#10181c] px-3 py-2 text-sm"
            value={me.workspace?.id ?? ''}
            onChange={(e) => onSelectWorkspace(e.target.value)}
          >
            {me.workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.tenantName} / {w.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
          >
            Logout
          </button>
        </div>
      </div>

      {error ? (
        <p className="mx-auto mb-3 max-w-7xl text-sm text-red-300">{error}</p>
      ) : null}

      <div className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-7xl overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--panel)] md:grid-cols-[320px_1fr]">
        <aside className="border-r border-[var(--line)]">
          <div className="border-b border-[var(--line)] px-5 py-4">
            <h1 className="text-2xl">Inbox</h1>
            <p className="text-sm text-[var(--muted)]">Scaffold UI · auth aktif</p>
          </div>
          <ul className="divide-y divide-[var(--line)]">
            {mockConversations.map((c) => (
              <li key={c.id} className="px-5 py-4 hover:bg-white/5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{c.name}</p>
                  <span className="text-xs uppercase tracking-wide text-[var(--muted)]">
                    {c.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--muted)]">{c.channel}</p>
                <p className="mt-2 text-sm text-[var(--ink)]/90">{c.preview}</p>
              </li>
            ))}
          </ul>
        </aside>

        <section className="flex flex-col">
          <header className="border-b border-[var(--line)] px-6 py-4">
            <h2 className="text-2xl">Rina Putri</h2>
            <p className="text-sm text-[var(--muted)]">
              WhatsApp · AI aktif · F0 auth/tenant/RLS ready
            </p>
          </header>

          <div className="flex-1 space-y-4 px-6 py-6">
            <div className="max-w-md rounded-2xl border border-[var(--line)] bg-[#1a282e] px-4 py-3">
              Halo, bisa cek ongkir ke Bandung untuk 2 kg?
            </div>
            <div className="ml-auto max-w-md rounded-2xl bg-[var(--accent)] px-4 py-3 text-[#06221e]">
              Siap. Sebentar saya cek ongkirnya ya.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
