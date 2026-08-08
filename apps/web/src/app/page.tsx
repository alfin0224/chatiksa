import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-16 md:px-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <header className="flex flex-col gap-4">
          <p className="text-sm tracking-[0.22em] uppercase text-[var(--accent)]">Chatiksa</p>
          <h1 className="max-w-3xl text-5xl leading-tight md:text-6xl">
            AI agents that close work, not just chats.
          </h1>
          <p className="max-w-2xl text-lg text-[var(--muted)]">
            Scaffold monorepo siap. Lanjut bangun channel spine, unified inbox, dan agent runtime
            enterprise.
          </p>
        </header>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/register"
            className="rounded-xl bg-[var(--accent)] px-5 py-3 font-medium text-[#06221e] transition hover:opacity-90"
          >
            Buat tenant
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-5 py-3"
          >
            Login
          </Link>
          <Link
            href="/inbox"
            className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-5 py-3"
          >
            Inbox
          </Link>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            ['apps/api', 'NestJS webhooks + queue producer'],
            ['apps/worker', 'BullMQ consumers + agent stub'],
            ['apps/web', 'Next.js inbox shell'],
          ].map(([title, desc]) => (
            <article
              key={title}
              className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5"
            >
              <h2 className="text-xl">{title}</h2>
              <p className="mt-2 text-[var(--muted)]">{desc}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
