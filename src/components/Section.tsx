export default function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="relative before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-line sm:before:inset-x-0"
    >
      <div className="mx-auto max-w-[60rem] px-6 sm:px-10">
        <div className="grid gap-8 py-16 sm:grid-cols-[8rem_1fr] sm:gap-12 sm:py-24">
          <div className="sm:sticky sm:top-28 sm:self-start">
            <span className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
              {index} — {title}
            </span>
          </div>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </section>
  );
}
