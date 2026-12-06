import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="relative before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-line sm:before:inset-x-0">
      <div className="mx-auto flex max-w-[60rem] items-center justify-center px-6 py-8 text-center font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted sm:px-10">
        <span>© 2026 {site.name}</span>
      </div>
    </footer>
  );
}
