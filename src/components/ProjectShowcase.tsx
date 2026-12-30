"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FeaturedProject } from "@/data/site";

function safeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.toString() : "#";
  } catch {
    return "#";
  }
}

const TYPEWRITER_START_DELAY_MS = 130;
const CLOSE_GRACE_MS = 130;
const CLOSING_LAYER_MS = 260;

function TypewriterCursor() {
  return (
    <span aria-hidden="true" className="relative inline-block w-0 align-baseline">
      <span className="typewriter-cursor absolute bottom-[-0.12em] left-[1.5px] h-[1.05em] w-[1.5px] rounded-full bg-accent" />
    </span>
  );
}

function TypewriterDetails({
  active,
  session,
  description,
  highlights,
}: {
  active: boolean;
  session: number;
  description: string;
  highlights: string[];
}) {
  const { offsets, totalChars } = useMemo(() => {
    const starts: number[] = [];
    let cursor = description.length;
    for (const item of highlights) {
      starts.push(cursor);
      cursor += item.length;
    }
    return { offsets: starts, totalChars: cursor };
  }, [description, highlights]);

  const [typed, setTyped] = useState<{ session: number; count: number }>({
    session: 0,
    count: 0,
  });

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || totalChars === 0) {
      setTyped({ session, count: totalChars });
      return;
    }

    setTyped({ session, count: 0 });

    let frameId = 0;
    const durationMs = Math.min(1650, Math.max(820, totalChars * 2.4));
    const startTime = performance.now() + TYPEWRITER_START_DELAY_MS;

    const tick = (now: number) => {
      if (now < startTime) {
        frameId = window.requestAnimationFrame(tick);
        return;
      }

      const progress = Math.min(1, (now - startTime) / durationMs);
      const nextCount = Math.floor(progress * totalChars);
      setTyped((prev) =>
        prev.session === session && prev.count === nextCount
          ? prev
          : { session, count: nextCount },
      );

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [active, session, totalChars]);

  const charCount = typed.session === session ? typed.count : 0;
  const descLen = description.length;
  const visibleDesc = description.slice(0, Math.min(charCount, descLen));
  const isTypingDesc = active && charCount < descLen;
  const isComplete = active && charCount >= totalChars;

  return (
    <div className="space-y-3">
      {/* Screen-reader accessible full text */}
      <div className="sr-only">
        <p>{description}</p>
        <ul>
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>

      {/* Typewriter description with pre-reserved height so lines never jump */}
      <p
        aria-hidden="true"
        className="relative text-[0.8125rem] leading-relaxed text-muted"
      >
        <span className="invisible select-none">{description}</span>
        <span className="absolute inset-0">
          {visibleDesc}
          {isTypingDesc ? <TypewriterCursor /> : null}
        </span>
      </p>

      {/* Typewriter highlights cascading in sequentially */}
      <ul aria-hidden="true" className="space-y-1.5">
        {highlights.map((highlight, idx) => {
          const offset = offsets[idx] ?? descLen;
          const shown = Math.max(
            0,
            Math.min(highlight.length, charCount - offset),
          );
          const visibleText = highlight.slice(0, shown);
          const hasStarted = charCount > offset;
          const isLast = idx === highlights.length - 1;
          const showCursor =
            active &&
            ((charCount >= offset && charCount < offset + highlight.length) ||
              (isComplete && isLast));

          return (
            <li
              key={highlight}
              className="flex gap-2.5 text-[0.8125rem] leading-relaxed text-muted"
            >
              <span
                className={`mt-[0.55rem] h-px w-2.5 shrink-0 bg-accent/65 transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
                  hasStarted
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-1 opacity-0"
                }`}
              />
              <span className="relative flex-1">
                <span className="invisible select-none">{highlight}</span>
                <span className="absolute inset-0">
                  {visibleText}
                  {showCursor ? <TypewriterCursor /> : null}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ProjectShowcase({
  items,
}: {
  items: FeaturedProject[];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [closingSlug, setClosingSlug] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Record<string, number>>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const closingLayerTimerRef = useRef<number | null>(null);
  const hoveredSlugRef = useRef<string | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearClosingLayerTimer = useCallback(() => {
    if (closingLayerTimerRef.current !== null) {
      window.clearTimeout(closingLayerTimerRef.current);
      closingLayerTimerRef.current = null;
    }
  }, []);

  const openDetails = useCallback(
    (slug: string) => {
      clearCloseTimer();
      clearClosingLayerTimer();
      setClosingSlug((current) => (current === slug ? null : current));
      if (hoveredSlugRef.current !== slug) {
        hoveredSlugRef.current = slug;
        setSessions((prev) => ({ ...prev, [slug]: (prev[slug] ?? 0) + 1 }));
        setHoveredSlug(slug);
      }
    },
    [clearCloseTimer, clearClosingLayerTimer],
  );

  const closeDetailsNow = useCallback(
    (slug?: string) => {
      clearCloseTimer();
      const current = hoveredSlugRef.current;
      if (current === null) return;
      if (slug !== undefined && current !== slug) return;

      hoveredSlugRef.current = null;
      setHoveredSlug(null);

      clearClosingLayerTimer();
      setClosingSlug(current);
      closingLayerTimerRef.current = window.setTimeout(() => {
        setClosingSlug(null);
        closingLayerTimerRef.current = null;
      }, CLOSING_LAYER_MS);
    },
    [clearCloseTimer, clearClosingLayerTimer],
  );

  const scheduleCloseDetails = useCallback(
    (slug: string) => {
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        closeDetailsNow(slug);
      }, CLOSE_GRACE_MS);
    },
    [clearCloseTimer, closeDetailsNow],
  );

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearClosingLayerTimer();
    };
  }, [clearCloseTimer, clearClosingLayerTimer]);

  // Dismiss popped-up details on Escape or tapping outside (touch/keyboard support)
  useEffect(() => {
    if (hoveredSlug === null) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeDetailsNow();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDetailsNow();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [hoveredSlug, closeDetailsNow]);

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
      <div
        ref={containerRef}
        className="grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        {items.map((project, index) => {
          const href = safeExternalUrl(project.url);
          const numberLabel = String(index + 1).padStart(2, "0");
          const isDetailsOpen = hoveredSlug === project.slug;
          const isClosing = closingSlug === project.slug && !isDetailsOpen;
          const detailsId = `project-details-${project.slug}`;

          const layerClass = isDetailsOpen
            ? "z-30"
            : isClosing
              ? "z-20"
              : "z-0";

          return (
            <div
              key={project.slug}
              style={{ animationDelay: `${Math.min(index, 5) * 65}ms` }}
              className={`project-card-enter relative h-full ${layerClass}`}
              onBlur={(event) => {
                if (
                  isDetailsOpen &&
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                ) {
                  closeDetailsNow(project.slug);
                }
              }}
            >
              <article
                className={`relative flex h-full flex-col border bg-bg transition-[transform,border-color,border-radius,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isDetailsOpen
                    ? "-translate-y-2 scale-[1.02] rounded-t-2xl rounded-b-none border-accent/50 border-b-transparent shadow-[0_18px_42px_-14px_rgba(23,21,15,0.2)] dark:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.82)]"
                    : "translate-y-0 scale-100 rounded-2xl border-line hover:border-fg/25"
                }`}
              >
                {/* Browser-framed project preview */}
                <div className="overflow-hidden rounded-t-[calc(1rem-1px)] border-b border-line bg-fg/[0.02]">
                  <div className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className="flex items-center gap-1.5"
                        aria-hidden="true"
                      >
                        <span
                          className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                            isDetailsOpen ? "bg-accent/70" : "bg-fg/15"
                          }`}
                        />
                        <span className="h-2 w-2 rounded-full bg-fg/15" />
                        <span className="h-2 w-2 rounded-full bg-fg/15" />
                      </div>
                      <span className="truncate font-mono text-[0.6875rem] tracking-[0.04em] text-muted">
                        {project.domain}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted">
                      {numberLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      closeDetailsNow();
                      setActiveIndex(index);
                    }}
                    aria-label={`Open full preview of ${project.name}`}
                    className="group/preview relative block aspect-[16/10] w-full cursor-pointer overflow-hidden text-left focus-visible:outline-offset-[-2px]"
                  >
                    <Image
                      src={project.previewImage}
                      alt={project.previewAlt}
                      width={1280}
                      height={800}
                      sizes="(max-width: 767px) 100vw, 440px"
                      priority={index < 2}
                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover/preview:scale-[1.025]"
                    />
                    <span className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-line bg-bg/90 px-3 py-1 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-fg opacity-0 backdrop-blur-md transition-opacity duration-200 group-focus-visible/preview:opacity-100 group-hover/preview:opacity-100">
                      Expand preview
                    </span>
                  </button>
                </div>

                {/* Project summary & footer (fixed height in grid flow) */}
                <div className="flex flex-1 flex-col px-5 pt-5 sm:px-6 sm:pt-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-lg font-medium tracking-tight">
                      {project.name}
                    </h2>
                    <span className="shrink-0 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted">
                      {project.year}
                    </span>
                  </div>

                  <p className="mt-1 text-[0.8125rem] text-accent">
                    {project.category}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-fg/85">
                    {project.summary}
                  </p>

                  <div className="mt-auto pt-5">
                    <ul className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[0.625rem] tracking-[0.1em] uppercase text-muted"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>

                    <div
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse" && isDetailsOpen) {
                          openDetails(project.slug);
                        }
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType === "mouse" && isDetailsOpen) {
                          scheduleCloseDetails(project.slug);
                        }
                      }}
                      className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4 pb-5 sm:pb-6"
                    >
                      {/* Hover-activated Details trigger (no toggle click on mouse) */}
                      <button
                        type="button"
                        aria-expanded={isDetailsOpen}
                        aria-controls={detailsId}
                        onPointerEnter={(event) => {
                          if (event.pointerType === "mouse") {
                            openDetails(project.slug);
                          }
                        }}
                        onPointerDown={(event) => {
                          if (event.pointerType !== "mouse") {
                            if (isDetailsOpen) {
                              closeDetailsNow(project.slug);
                            } else {
                              openDetails(project.slug);
                            }
                          }
                        }}
                        onFocus={(event) => {
                          if (event.currentTarget.matches(":focus-visible")) {
                            openDetails(project.slug);
                          }
                        }}
                        className={`group/details relative inline-flex cursor-default items-center gap-2 py-1 font-mono text-[0.6875rem] tracking-[0.12em] uppercase transition-colors duration-200 ${
                          isDetailsOpen
                            ? "text-accent"
                            : "text-muted hover:text-accent"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full transition-[background-color,transform] duration-200 ${
                            isDetailsOpen
                              ? "scale-125 bg-accent"
                              : "bg-fg/30 group-hover/details:bg-accent"
                          }`}
                        />
                        <span className="relative pb-0.5">
                          Details
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-x-0 bottom-0 border-b border-dashed transition-opacity duration-200 ${
                              isDetailsOpen
                                ? "border-accent/40 opacity-0"
                                : "border-fg/35 opacity-100 group-hover/details:opacity-0"
                            }`}
                          />
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                              isDetailsOpen
                                ? "scale-x-100"
                                : "scale-x-0 group-hover/details:scale-x-100"
                            }`}
                          />
                        </span>
                      </button>

                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 rounded-full bg-fg px-3.5 py-1.5 text-xs font-medium text-bg transition-opacity hover:opacity-85"
                      >
                        Visit live ↗
                      </a>
                    </div>
                  </div>
                </div>

                {/* Floating popped-up details panel (zero layout impact on sibling cards) */}
                <div
                  id={detailsId}
                  role="region"
                  aria-label={`${project.name} details`}
                  aria-hidden={!isDetailsOpen}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") {
                      openDetails(project.slug);
                    }
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse") {
                      scheduleCloseDetails(project.slug);
                    }
                  }}
                  className={`absolute -inset-x-px top-[calc(100%-1px)] z-10 grid overflow-hidden rounded-b-2xl border border-t-0 bg-bg transition-[grid-template-rows,opacity,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isDetailsOpen
                      ? "pointer-events-auto grid-rows-[1fr] border-accent/50 opacity-100 shadow-[0_26px_48px_-14px_rgba(23,21,15,0.22)] dark:shadow-[0_30px_58px_-12px_rgba(0,0,0,0.86)]"
                      : "pointer-events-none grid-rows-[0fr] border-transparent opacity-0 shadow-none"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div
                      className={`border-t border-line/70 px-5 pt-4 pb-5 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:px-6 sm:pb-6 ${
                        isDetailsOpen
                          ? "translate-y-0 opacity-100"
                          : "-translate-y-1.5 opacity-0"
                      }`}
                    >
                      <div className="mb-3 flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-accent"
                        />
                        Overview &amp; Highlights
                      </div>

                      <TypewriterDetails
                        active={isDetailsOpen}
                        session={sessions[project.slug] ?? 0}
                        description={project.description}
                        highlights={project.highlights}
                      />
                    </div>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* Lightbox preview modal */}
      {activeProject && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 p-4 backdrop-blur-md sm:p-8"
          onClick={close}
        >
          <div
            className="modal-enter flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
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
                  className="cursor-pointer rounded-full border border-line px-3 py-1 font-mono text-[0.6875rem] text-muted transition-colors hover:border-fg/30 hover:text-fg"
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
                  className="cursor-pointer rounded-full border border-line px-3 py-1 font-mono text-[0.6875rem] text-muted transition-colors hover:border-fg/30 hover:text-fg"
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
                  className="cursor-pointer rounded-full border border-line px-3 py-1.5 font-mono text-[0.6875rem] text-muted transition-colors hover:border-fg/30 hover:text-fg"
                >
                  Esc
                </button>
              </div>
            </div>

            <div className="overflow-y-auto">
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

              <div className="space-y-3 border-t border-line px-4 py-4 sm:px-6">
                <p className="text-sm leading-relaxed text-muted">
                  {activeProject.description}
                </p>
                <ul className="space-y-1.5">
                  {activeProject.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex gap-2.5 text-[0.8125rem] leading-relaxed text-muted"
                    >
                      <span className="mt-[0.55rem] h-px w-2.5 shrink-0 bg-line" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
