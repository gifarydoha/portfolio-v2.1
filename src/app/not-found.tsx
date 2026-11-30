import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="wrap grid min-h-screen place-content-center gap-6 text-center">
      <p className="label">404</p>
      <h1 className="display text-[clamp(3rem,12vw,10rem)]">Lost?</h1>
      <Link href="/" className="mx-auto rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink">
        Back home
      </Link>
    </main>
  );
}
