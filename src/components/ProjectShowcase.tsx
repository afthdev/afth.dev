"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FeaturedProject } from "@/data/site";

function safeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.toString() : "#";
  } catch {
    return "#";
  }
}

const INITIAL_VISIBLE_COUNT = 4;
const LOAD_MORE_STEP = 4;
const UNFOLD_SETTLE_MS = 600;
const COLLAPSE_DURATION_MS = 420;
const TYPEWRITER_START_DELAY_MS = 130;
const CLOSE_GRACE_MS = 130;
const CLOSING_LAYER_MS = 260;
const FLOW_REPEAT_INDICES = [0, 1, 2, 3] as const;

type RevealMode = "pending" | "nav" | "tap";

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

function ProjectCard({
  project,
  index,
  revealMode,
  revealKey,
  animationDelayMs,
  isDetailsOpen,
  isClosing,
  session,
  onOpenDetails,
  onCloseDetailsNow,
  onScheduleCloseDetails,
  onOpenPreview,
}: {
  project: FeaturedProject;
  index: number;
  revealMode: RevealMode;
  revealKey?: string;
  animationDelayMs: number;
  isDetailsOpen: boolean;
  isClosing: boolean;
  session: number;
  onOpenDetails: (slug: string) => void;
  onCloseDetailsNow: (slug?: string) => void;
  onScheduleCloseDetails: (slug: string) => void;
  onOpenPreview: (index: number) => void;
}) {
  const href = safeExternalUrl(project.url);
  const numberLabel = String(index + 1).padStart(2, "0");
  const detailsId = `project-details-${project.slug}`;

  const layerClass = isDetailsOpen
    ? "z-30"
    : isClosing
      ? "z-20"
      : "z-0";

  const motionClass =
    revealMode === "pending"
      ? "project-card-pending"
      : revealMode === "tap"
        ? "project-card-tap-enter"
        : "project-card-enter";

  return (
    <div
      data-reveal-key={revealKey}
      style={
        revealMode === "pending"
          ? undefined
          : { animationDelay: `${animationDelayMs}ms` }
      }
      className={`${motionClass} relative h-full ${layerClass}`}
      onBlur={(event) => {
        if (
          isDetailsOpen &&
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          onCloseDetailsNow(project.slug);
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
        {revealMode === "tap" && !isDetailsOpen ? (
          <span
            aria-hidden="true"
            style={{ animationDelay: `${animationDelayMs + 70}ms` }}
            className="project-card-rim pointer-events-none absolute -inset-px rounded-2xl border border-accent/65 opacity-0 shadow-[0_14px_34px_-16px_rgba(163,80,47,0.28)] dark:shadow-[0_16px_38px_-14px_rgba(227,155,127,0.2)]"
          />
        ) : null}

        {/* Browser-framed project preview */}
        <div className="overflow-hidden rounded-t-[calc(1rem-1px)] border-b border-line bg-fg/[0.02]">
          <div className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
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
              onCloseDetailsNow();
              onOpenPreview(index);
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
                  onOpenDetails(project.slug);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse" && isDetailsOpen) {
                  onScheduleCloseDetails(project.slug);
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
                    onOpenDetails(project.slug);
                  }
                }}
                onPointerDown={(event) => {
                  if (event.pointerType !== "mouse") {
                    if (isDetailsOpen) {
                      onCloseDetailsNow(project.slug);
                    } else {
                      onOpenDetails(project.slug);
                    }
                  }
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) {
                    onOpenDetails(project.slug);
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
              onOpenDetails(project.slug);
            }
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") {
              onScheduleCloseDetails(project.slug);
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
                session={session}
                description={project.description}
                highlights={project.highlights}
              />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function ExtraProjectBatch({
  id,
  batchItems,
  startIndex,
  isCollapsing,
  hoveredSlug,
  closingSlug,
  sessions,
  onOpenDetails,
  onCloseDetailsNow,
  onScheduleCloseDetails,
  onOpenPreview,
  onBatchRevealStart,
}: {
  id?: string;
  batchItems: FeaturedProject[];
  startIndex: number;
  isCollapsing: boolean;
  hoveredSlug: string | null;
  closingSlug: string | null;
  sessions: Record<string, number>;
  onOpenDetails: (slug: string) => void;
  onCloseDetailsNow: (slug?: string) => void;
  onScheduleCloseDetails: (slug: string) => void;
  onOpenPreview: (index: number) => void;
  onBatchRevealStart: (element: HTMLDivElement) => void;
}) {
  const batchRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [settled, setSettled] = useState(false);
  const onRevealRef = useRef(onBatchRevealStart);
  onRevealRef.current = onBatchRevealStart;

  const hasActiveDetails = batchItems.some(
    (item) => item.slug === hoveredSlug || item.slug === closingSlug,
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      setExpanded(true);
      setSettled(true);
      if (batchRef.current) {
        onRevealRef.current(batchRef.current);
      }
      return;
    }

    let innerFrameId = 0;
    let settleTimer: number | null = null;

    const outerFrameId = window.requestAnimationFrame(() => {
      innerFrameId = window.requestAnimationFrame(() => {
        setExpanded(true);
        if (batchRef.current) {
          onRevealRef.current(batchRef.current);
        }
        settleTimer = window.setTimeout(() => {
          setSettled(true);
        }, UNFOLD_SETTLE_MS);
      });
    });

    return () => {
      window.cancelAnimationFrame(outerFrameId);
      window.cancelAnimationFrame(innerFrameId);
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
      }
    };
  }, []);

  const isOpen = expanded && !isCollapsing;
  const allowOverflow = isOpen && (settled || hasActiveDetails);

  return (
    <div
      id={id}
      ref={batchRef}
      className={`relative grid transition-[grid-template-rows,opacity] motion-reduce:transition-none ${
        isCollapsing
          ? "duration-[420ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
          : "duration-[560ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
      } ${hasActiveDetails ? "z-30" : "z-10"} ${
        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div
        className={`min-h-0 ${
          allowOverflow ? "overflow-visible" : "overflow-hidden"
        }`}
      >
        <div
          className={`grid grid-cols-1 gap-6 pt-6 transition-transform duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none md:grid-cols-2 ${
            isCollapsing
              ? "-translate-y-2 scale-[0.985]"
              : "translate-y-0 scale-100"
          }`}
        >
          {batchItems.map((project, offset) => {
            const globalIndex = startIndex + offset;
            return (
              <ProjectCard
                key={project.slug}
                project={project}
                index={globalIndex}
                revealMode="tap"
                animationDelayMs={70 + offset * 95}
                isDetailsOpen={hoveredSlug === project.slug}
                isClosing={
                  closingSlug === project.slug && hoveredSlug !== project.slug
                }
                session={sessions[project.slug] ?? 0}
                onOpenDetails={onOpenDetails}
                onCloseDetailsNow={onCloseDetailsNow}
                onScheduleCloseDetails={onScheduleCloseDetails}
                onOpenPreview={onOpenPreview}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FlowingShowMoreControl({
  visibleCount,
  totalCount,
  nextBatchCount,
  remainingCount,
  isCollapsing,
  hasEntered,
  enterDelayMs,
  controlsId,
  onShowMore,
  onShowLess,
}: {
  visibleCount: number;
  totalCount: number;
  nextBatchCount: number;
  remainingCount: number;
  isCollapsing: boolean;
  hasEntered: boolean;
  enterDelayMs: number;
  controlsId: string;
  onShowMore: () => void;
  onShowLess: () => void;
}) {
  const progressPercent = Math.min(100, (visibleCount / totalCount) * 100);
  const shownLabel = String(visibleCount).padStart(2, "0");
  const totalLabel = String(totalCount).padStart(2, "0");
  const remainingLabel = String(remainingCount).padStart(2, "0");

  return (
    <div
      data-reveal-key="control"
      style={hasEntered ? { animationDelay: `${enterDelayMs}ms` } : undefined}
      className={`relative z-0 mt-9 sm:mt-11 ${
        hasEntered ? "show-more-enter" : "show-more-pending"
      }`}
    >
      {remainingCount > 0 ? (
        <button
          key="show-more"
          type="button"
          onClick={onShowMore}
          aria-expanded={visibleCount > INITIAL_VISIBLE_COUNT}
          aria-controls={controlsId}
          className="group/flow show-more-enter relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-line bg-fg/[0.015] py-5 text-left transition-[border-color,background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent/45 hover:bg-accent/[0.035] hover:shadow-[0_14px_36px_-18px_rgba(163,80,47,0.26)] active:scale-[0.992] dark:bg-fg/[0.02] dark:hover:bg-accent/[0.05] dark:hover:shadow-[0_16px_42px_-16px_rgba(227,155,127,0.18)] sm:py-6"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_130%_at_50%_50%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_72%)] opacity-0 transition-opacity duration-300 group-hover/flow:opacity-100"
          />

          <span className="sr-only">
            Show more — reveal {nextBatchCount} more{" "}
            {nextBatchCount === 1 ? "project" : "projects"} ({remainingCount}{" "}
            remaining)
          </span>

          {/* Continuous flowing animated text stream */}
          <span
            aria-hidden="true"
            className="relative flex w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_9%,black_91%,transparent)] motion-reduce:hidden"
          >
            <span className="show-more-marquee-track flex w-max shrink-0 items-center">
              {[0, 1].map((trackCopy) => (
                <span
                  key={trackCopy}
                  className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
                >
                  {FLOW_REPEAT_INDICES.map((segmentIndex) => (
                    <span
                      key={segmentIndex}
                      className="inline-flex shrink-0 items-center gap-4 sm:gap-5"
                    >
                      <span
                        className={`show-more-shimmer font-display text-[1.65rem] leading-none tracking-[-0.01em] sm:text-[2rem] ${
                          segmentIndex % 2 === 1 ? "italic" : ""
                        }`}
                      >
                        Show more
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-accent/65 transition-transform duration-300 group-hover/flow:scale-125 group-hover/flow:bg-accent" />
                      <span className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted transition-colors duration-300 group-hover/flow:text-fg/80">
                        +{remainingLabel} more
                      </span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="show-more-arrow text-accent/80 transition-colors duration-300 group-hover/flow:text-accent"
                      >
                        <path d="M8 3v10" />
                        <path d="m4.5 9.5 3.5 3.5 3.5-3.5" />
                      </svg>
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </span>

          {/* Static centered fallback when prefers-reduced-motion is enabled */}
          <span
            aria-hidden="true"
            className="hidden items-center justify-center gap-4 motion-reduce:flex"
          >
            <span className="show-more-shimmer font-display text-[1.65rem] leading-none tracking-[-0.01em] sm:text-[2rem]">
              Show more
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
            <span className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-muted">
              +{remainingLabel} more
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-accent"
            >
              <path d="M8 3v10" />
              <path d="m4.5 9.5 3.5 3.5 3.5-3.5" />
            </svg>
          </span>
        </button>
      ) : (
        <div key="show-less" className="show-more-enter flex justify-center">
          <button
            type="button"
            disabled={isCollapsing}
            onClick={onShowLess}
            aria-expanded={!isCollapsing}
            aria-controls={controlsId}
            className="group/less inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-line bg-bg px-5 py-2.5 font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-muted transition-[border-color,color,background-color,transform] duration-250 hover:border-accent/45 hover:bg-accent/[0.03] hover:text-accent active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform duration-250 group-hover/less:-translate-y-0.5 motion-reduce:transition-none"
            >
              <path d="M8 13V3" />
              <path d="m4.5 6.5 3.5-3.5 3.5 3.5" />
            </svg>
            <span>Show less</span>
          </button>
        </div>
      )}

      {/* Subtle collection progress indicator */}
      <div className="mt-4 flex items-center justify-center gap-3 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
        <span>
          Showing {shownLabel} of {totalLabel}
        </span>
        <span
          aria-hidden="true"
          className="h-[1.5px] w-14 overflow-hidden rounded-full bg-line"
        >
          <span
            style={{ width: `${progressPercent}%` }}
            className="block h-full rounded-full bg-accent transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          />
        </span>
      </div>
    </div>
  );
}

export default function ProjectShowcase({
  items,
}: {
  items: FeaturedProject[];
}) {
  const [visibleCount, setVisibleCount] = useState(() =>
    Math.min(INITIAL_VISIBLE_COUNT, items.length),
  );
  const [isCollapsing, setIsCollapsing] = useState(false);
  const [revealedOnScroll, setRevealedOnScroll] = useState<
    Record<string, number>
  >({});

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [closingSlug, setClosingSlug] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Record<string, number>>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const closingLayerTimerRef = useRef<number | null>(null);
  const collapseTimerRef = useRef<number | null>(null);
  const hoveredSlugRef = useRef<string | null>(null);
  const extraGridId = useId();

  const initialItems = useMemo(
    () => items.slice(0, INITIAL_VISIBLE_COUNT),
    [items],
  );

  const visibleItems = useMemo(
    () => items.slice(0, visibleCount),
    [items, visibleCount],
  );

  const extraBatches = useMemo(() => {
    const batches: Array<{
      startIndex: number;
      items: FeaturedProject[];
    }> = [];
    for (
      let start = INITIAL_VISIBLE_COUNT;
      start < visibleCount;
      start += LOAD_MORE_STEP
    ) {
      const slice = items.slice(
        start,
        Math.min(start + LOAD_MORE_STEP, visibleCount),
      );
      if (slice.length > 0) {
        batches.push({ startIndex: start, items: slice });
      }
    }
    return batches;
  }, [items, visibleCount]);

  const remainingCount = Math.max(0, items.length - visibleCount);
  const nextBatchCount = Math.min(LOAD_MORE_STEP, remainingCount);
  const hasMoreItems = items.length > INITIAL_VISIBLE_COUNT;

  // Choreographed reveal on first navigation into /project:
  // Row 1 (indices 0 & 1) animates immediately on mount;
  // Row 2 (indices 2 & 3) and the flowing Show more bar animate seamlessly
  // either in the same initial wave (tall viewports) or as they enter the viewport.
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      const immediate: Record<string, number> = { control: 0 };
      for (let i = 2; i < Math.min(INITIAL_VISIBLE_COUNT, items.length); i++) {
        immediate[String(i)] = 0;
      }
      setRevealedOnScroll(immediate);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let isInitialPass = true;
    const initialPassTimer = window.setTimeout(() => {
      isInitialPass = false;
    }, 260);

    const observer = new IntersectionObserver(
      (entries) => {
        const updates: Record<string, number> = {};
        let hasUpdates = false;

        for (const entry of entries) {
          const isVisibleOrPassed =
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight;
          if (!isVisibleOrPassed) continue;

          const key = (entry.target as HTMLElement).dataset.revealKey;
          if (!key) continue;

          if (key === "control") {
            updates[key] = isInitialPass ? 520 : 110;
          } else {
            const idx = Number(key);
            updates[key] = isInitialPass
              ? 160 + idx * 100
              : 40 + (idx % 2) * 100;
          }

          hasUpdates = true;
          observer.unobserve(entry.target);
        }

        if (hasUpdates) {
          setRevealedOnScroll((prev) => {
            let changed = false;
            const next = { ...prev };
            for (const [k, delay] of Object.entries(updates)) {
              if (next[k] === undefined) {
                next[k] = delay;
                changed = true;
              }
            }
            return changed ? next : prev;
          });
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -16px 0px" },
    );

    const targets = container.querySelectorAll<HTMLElement>("[data-reveal-key]");
    targets.forEach((node) => observer.observe(node));

    return () => {
      window.clearTimeout(initialPassTimer);
      observer.disconnect();
    };
  }, [items.length]);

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

  const clearCollapseTimer = useCallback(() => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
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

  const handleBatchRevealStart = useCallback((element: HTMLDivElement) => {
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    if (rect.top > viewportHeight * 0.62) {
      const targetTop = viewportHeight * 0.24;
      const delta = Math.min(420, Math.max(0, rect.top - targetTop));
      if (delta > 24) {
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollBy({
          top: delta,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    }
  }, []);

  const handleShowMore = useCallback(() => {
    clearCollapseTimer();
    setIsCollapsing(false);
    closeDetailsNow();
    setVisibleCount((current) => Math.min(items.length, current + LOAD_MORE_STEP));
  }, [clearCollapseTimer, closeDetailsNow, items.length]);

  const handleShowLess = useCallback(() => {
    if (isCollapsing) return;
    closeDetailsNow();
    clearCollapseTimer();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      setVisibleCount(Math.min(INITIAL_VISIBLE_COUNT, items.length));
      return;
    }

    setIsCollapsing(true);
    collapseTimerRef.current = window.setTimeout(() => {
      setVisibleCount(Math.min(INITIAL_VISIBLE_COUNT, items.length));
      setIsCollapsing(false);
      collapseTimerRef.current = null;

      // Ensure the bottom of the 4-card wrap stays cleanly in view after collapse
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.bottom < 120) {
          containerRef.current.scrollIntoView({
            behavior: "smooth",
            block: "end",
          });
        }
      }
    }, COLLAPSE_DURATION_MS);
  }, [isCollapsing, closeDetailsNow, clearCollapseTimer, items.length]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearClosingLayerTimer();
      clearCollapseTimer();
    };
  }, [clearCloseTimer, clearClosingLayerTimer, clearCollapseTimer]);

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
      current === null
        ? null
        : (current - 1 + visibleItems.length) % visibleItems.length,
    );
  }, [visibleItems.length]);
  const next = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % visibleItems.length,
    );
  }, [visibleItems.length]);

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

  const activeProject =
    activeIndex !== null && activeIndex < visibleItems.length
      ? visibleItems[activeIndex]
      : null;

  const initialBatchHasActiveDetails = initialItems.some(
    (item) => item.slug === hoveredSlug || item.slug === closingSlug,
  );

  const controlHasEntered = revealedOnScroll.control !== undefined;
  const controlDelayMs = revealedOnScroll.control ?? 0;

  return (
    <>
      <div ref={containerRef}>
        {/* Initial 4-card wrapped grid */}
        <div
          className={`relative grid grid-cols-1 gap-6 md:grid-cols-2 ${
            initialBatchHasActiveDetails ? "z-30" : "z-10"
          }`}
        >
          {initialItems.map((project, index) => {
            const isAboveFold = index < 2;
            const revealedDelay = revealedOnScroll[String(index)];
            const revealMode: RevealMode = isAboveFold
              ? "nav"
              : revealedDelay !== undefined
                ? "nav"
                : "pending";
            const animationDelayMs = isAboveFold
              ? 160 + index * 100
              : (revealedDelay ?? 0);

            return (
              <ProjectCard
                key={project.slug}
                project={project}
                index={index}
                revealMode={revealMode}
                revealKey={isAboveFold ? undefined : String(index)}
                animationDelayMs={animationDelayMs}
                isDetailsOpen={hoveredSlug === project.slug}
                isClosing={
                  closingSlug === project.slug && hoveredSlug !== project.slug
                }
                session={sessions[project.slug] ?? 0}
                onOpenDetails={openDetails}
                onCloseDetailsNow={closeDetailsNow}
                onScheduleCloseDetails={scheduleCloseDetails}
                onOpenPreview={setActiveIndex}
              />
            );
          })}
        </div>

        {/* Extra batches revealed smoothly on Show more tap */}
        {extraBatches.map((batch, batchIdx) => (
          <ExtraProjectBatch
            key={batch.startIndex}
            id={batchIdx === 0 ? extraGridId : undefined}
            batchItems={batch.items}
            startIndex={batch.startIndex}
            isCollapsing={isCollapsing}
            hoveredSlug={hoveredSlug}
            closingSlug={closingSlug}
            sessions={sessions}
            onOpenDetails={openDetails}
            onCloseDetailsNow={closeDetailsNow}
            onScheduleCloseDetails={scheduleCloseDetails}
            onOpenPreview={setActiveIndex}
            onBatchRevealStart={handleBatchRevealStart}
          />
        ))}

        {/* Flowing animated Show more / Show less control */}
        {hasMoreItems ? (
          <FlowingShowMoreControl
            visibleCount={visibleCount}
            totalCount={items.length}
            nextBatchCount={nextBatchCount}
            remainingCount={remainingCount}
            isCollapsing={isCollapsing}
            hasEntered={controlHasEntered}
            enterDelayMs={controlDelayMs}
            controlsId={extraGridId}
            onShowMore={handleShowMore}
            onShowLess={handleShowLess}
          />
        ) : null}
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
                  {activeIndex + 1}/{visibleItems.length}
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
