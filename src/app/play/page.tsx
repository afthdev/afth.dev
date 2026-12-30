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
    <main className="flex h-dvh flex-col overflow-x-hidden overflow-y-auto">
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:h-14 sm:px-8 [@media(max-height:520px)]:h-11">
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

      <div className="flex min-h-[300px] flex-1 items-center justify-center p-2 sm:p-4 lg:p-6 [@media(max-height:520px)]:p-2">
        <TetrisLounge />
      </div>
    </main>
  );
}
