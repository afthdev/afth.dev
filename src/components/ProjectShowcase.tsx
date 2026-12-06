"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { FeaturedProject } from "@/data/site";

function safeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.toString() : "#";
  } catch {
    return "#";
  }
}

export default function ProjectShowcase({
  items,
}: {
  items: FeaturedProject[];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + items.length) % items.length,
    );
  }, [items.length]);
  const next = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % items.length,
    );
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, prev, next]);

  const activeProject = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <div className="space-y-12">
        {items.map((project, index) => {
          const href = safeExternalUrl(project.url);
          const numberLabel = String(index + 1).padStart(2, "0");

          return (
            <article
              key={project.slug}
              className="group overflow-hidden rounded-2xl border border-line bg-bg transition-colors hover:border-fg/25"
            >
              {/* Browser-framed project preview */}
              <div className="border-b border-line bg-fg/[0.02]">
                <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-fg/15" />
                      <span className="h-2 w-2 rounded-full bg-fg/15" />
                      <span className="h-2 w-2 rounded-full bg-fg/15" />
                    </div>
                    <span className="truncate font-mono text-[0.6875rem] tracking-[0.04em] text-muted">
                      {project.domain}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted">
                    {numberLabel} · Preview
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Open full preview of ${project.name}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden text-left focus-visible:outline-offset-[-2px]"
                >
                  <Image
                    src={project.previewImage}
                    alt={project.previewAlt}
                    width={1280}
                    height={800}
                    sizes="(max-width: 768px) 100vw, 720px"
                    priority={index < 2}
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                  />
                  <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-line bg-bg/90 px-3 py-1 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-fg opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                    Expand preview
                  </span>
                </button>
              </div>

              {/* Project description & details */}
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="text-xl font-medium tracking-tight">
                      {project.name}
                    </h2>
                    <span className="text-[0.8125rem] text-accent">
                      {project.category}
                    </span>
                  </div>
                  <span className="font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted">
                    {project.year}
                  </span>
                </div>

                <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg/90">
                  {project.summary}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {project.description}
                </p>

                <ul className="mt-4 space-y-1.5">
                  {project.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex gap-3 text-sm leading-relaxed text-muted"
                    >
                      <span className="mt-[0.55rem] h-px w-3 shrink-0 bg-line" />
                      {highlight}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                  <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[0.625rem] tracking-[0.1em] uppercase text-muted"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className="rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-fg/30 hover:text-fg"
                    >
                      Preview
                    </button>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-fg px-4 py-1.5 text-xs font-medium text-bg transition-opacity hover:opacity-85"
                    >
                      Visit live ↗
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox preview modal */}
      {activeProject && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 p-4 backdrop-blur-md sm:p-8"
          onClick={close}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h3
                    id="preview-modal-title"
                    className="text-base font-medium tracking-tight"
                  >
                    {activeProject.name}
                  </h3>
                  <span className="font-mono text-[0.625rem] tracking-[0.12em] uppercase text-accent">
                    {activeProject.category}
                  </span>
                </div>
                <p className="truncate font-mono text-[0.6875rem] text-muted">
                  {activeProject.domain}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous project preview"
                  className="rounded-full border border-line px-3 py-1 font-mono text-[0.6875rem] text-muted transition-colors hover:border-fg/30 hover:text-fg"
                >
                  ←
                </button>
                <span className="font-mono text-[0.625rem] tracking-[0.12em] text-muted">
                  {activeIndex + 1}/{items.length}
                </span>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next project preview"
                  className="rounded-full border border-line px-3 py-1 font-mono text-[0.6875rem] text-muted transition-colors hover:border-fg/30 hover:text-fg"
                >
                  →
                </button>
                <a
                  href={safeExternalUrl(activeProject.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 rounded-full bg-fg px-3.5 py-1.5 text-xs font-medium text-bg transition-opacity hover:opacity-85"
                >
                  Open app ↗
                </a>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close preview"
                  className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.6875rem] text-muted transition-colors hover:border-fg/30 hover:text-fg"
                >
                  Esc
                </button>
              </div>
            </div>

            <div className="relative aspect-[16/10] w-full bg-fg/[0.03]">
              <Image
                src={activeProject.previewImage}
                alt={activeProject.previewAlt}
                width={1280}
                height={800}
                sizes="(max-width: 1024px) 100vw, 896px"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="border-t border-line px-4 py-4 sm:px-6">
              <p className="text-sm leading-relaxed text-muted">
                {activeProject.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
