import type { Metadata } from "next";
import Link from "next/link";
import TetrisLounge from "@/components/TetrisLounge";
import ThemeToggle from "@/components/ThemeToggle";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Play",
  description: `Pocket Tetris breakroom on ${site.name}'s portfolio.`,
  alternates: { canonical: "/play" },
};

export default function PlayPage() {
  return (
    <main className="flex min-h-dvh flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-6 sm:px-10">
        <Link
          href="/"
          className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-muted transition-colors hover:text-fg"
        >
          ← Back to site
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-muted sm:inline">
            Breakroom
          </span>
          <ThemeToggle />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-8 sm:px-10 sm:py-10">
        <div className="w-full max-w-[46rem]">
          <TetrisLounge />
        </div>
      </div>
    </main>
  );
}
