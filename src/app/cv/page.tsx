import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Résumé",
  description: `Résumé of ${site.name}, ${site.role}.`,
};

export default function CvPage() {
  return (
    <main className="flex min-h-dvh flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-10">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-muted transition-colors hover:text-fg"
        >
          ← Back to site
        </Link>
        <div className="flex items-center gap-2">
          <a
            href="/cv.pdf#zoom=100"
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg sm:block"
          >
            Open in new tab
          </a>
          <a
            href="/cv.pdf"
            download="Akbar-Maulana-Alfatih-CV.pdf"
            className="rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85"
          >
            Download CV
          </a>
          <ThemeToggle />
        </div>
      </div>

      {/* iOS Safari renders only the first page of an iframed PDF, so small screens get direct PDF links */}
      <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6 sm:hidden">
        <p className="font-display text-3xl tracking-tight">
          Akbar Maulana Alfatih
        </p>
        <p className="text-sm text-muted">
          {site.role} — résumé, 2 pages. Download it or open it in a new tab at
          100% zoom to read.
        </p>
        <a
          href="/cv.pdf#zoom=100"
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg"
        >
          Open PDF
        </a>
      </div>

      <iframe
        src="/cv.pdf#zoom=100"
        title={`${site.name} — résumé`}
        className="hidden h-[calc(100dvh-4rem)] w-full flex-1 border-0 bg-line/20 sm:block"
      />
    </main>
  );
}
