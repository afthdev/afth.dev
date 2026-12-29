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
      <div className="mx-auto flex h-16 max-w-[60rem] items-center justify-between px-6 sm:px-10">
        <Link
          href={active === "home" ? "#top" : "/"}
          className="group flex items-center gap-2.5"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full border border-line font-mono text-[0.625rem] tracking-tight transition-colors group-hover:border-accent group-hover:text-accent">
            {site.initials}
          </span>
          <span className="text-sm font-medium tracking-tight">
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
            href="/#play"
            className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted transition-colors hover:border-accent hover:text-accent sm:hidden"
          >
            Play
          </Link>

          <Link
            href="/cv"
            className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted transition-colors hover:border-accent hover:text-accent"
          >
            CV
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
