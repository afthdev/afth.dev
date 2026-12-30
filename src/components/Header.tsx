import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { nav, site } from "@/data/site";

export default function Header({
  active = "home",
}: {
  active?: "home" | "project";
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[60rem] items-center justify-between gap-2 px-4 sm:px-10">
        <Link
          href={active === "home" ? "#top" : "/"}
          className="group flex shrink-0 items-center gap-2 sm:gap-2.5"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line font-mono text-[0.625rem] tracking-tight transition-colors group-hover:border-accent group-hover:text-accent">
            {site.initials}
          </span>
          <span className="whitespace-nowrap text-sm font-medium tracking-tight">
            {site.shortName}
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <nav className="hidden items-center gap-1 sm:flex">
            {nav.map((item) => {
              const isCurrent = active === "project" && item.href === "/project";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`rounded-full px-3 py-1.5 text-[0.8125rem] transition-colors ${
                    isCurrent
                      ? "bg-fg/5 font-medium text-fg"
                      : "text-muted hover:bg-fg/5 hover:text-fg"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/project"
            aria-current={active === "project" ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] uppercase transition-colors sm:hidden ${
              active === "project"
                ? "border-accent text-accent"
                : "border-line text-muted hover:border-accent hover:text-accent"
            }`}
          >
            Project
          </Link>

          <Link
            href="/cv"
            aria-label="Résumé / CV"
            title="Résumé / CV"
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent sm:h-9 sm:w-9"
          >
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <line x1="10" y1="9" x2="8" y2="9" />
            </svg>
          </Link>

          <Link
            href="/play"
            aria-label="Play Tetris"
            title="Play Tetris"
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent sm:h-9 sm:w-9"
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="6" y1="11" x2="10" y2="11" />
              <line x1="8" y1="9" x2="8" y2="13" />
              <circle cx="15" cy="12" r="0.9" fill="currentColor" stroke="none" />
              <circle cx="17.5" cy="10" r="0.9" fill="currentColor" stroke="none" />
              <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5Z" />
            </svg>
          </Link>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
