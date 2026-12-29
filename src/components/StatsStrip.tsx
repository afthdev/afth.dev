"use client";

import Link from "next/link";
import {
  Fragment,
  type MouseEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import Reveal from "@/components/Reveal";
import type { StatItem, TechStack } from "@/data/site";

const TECH_LABELS: Record<TechStack, string> = {
  flutter: "Flutter",
  "react-native": "React Native",
  react: "React",
};

function TechStackLogo({ tech }: { tech: TechStack }) {
  const label = TECH_LABELS[tech];

  return (
    <span className="group/tech relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
      {tech === "flutter" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-4 w-4"
        >
          <path
            d="M14 1.6 3.6 12l3.2 3.2L20.4 1.6Z"
            fill="#54C5F8"
          />
          <path
            d="M14 11.2 8.4 16.8 11.6 20l8.8-8.8Z"
            fill="#54C5F8"
          />
          <path
            d="M8.4 16.8 11.6 13.6 14.8 16.8 11.6 20Z"
            fill="#29B6F6"
          />
          <path
            d="M11.6 20 14 22.4h6.4l-5.6-5.6Z"
            className="fill-[#01579B] dark:fill-[#027DFD]"
          />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-4 w-4 text-[#087EA4] dark:text-[#61DAFB]"
        >
          <circle cx="12" cy="12" r="2.05" fill="currentColor" />
          <g fill="none" stroke="currentColor" strokeWidth="1.3">
            <ellipse cx="12" cy="12" rx="10" ry="3.85" />
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="3.85"
              transform="rotate(60 12 12)"
            />
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="3.85"
              transform="rotate(120 12 12)"
            />
          </g>
        </svg>
      )}
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-full z-10 mb-1.5 whitespace-nowrap rounded-md border border-line bg-bg px-1.5 py-0.5 font-mono text-[0.5625rem] tracking-[0.06em] text-muted opacity-0 shadow-sm transition-opacity duration-150 group-hover/tech:opacity-100"
      >
        {label}
      </span>
    </span>
  );
}

const APP_LINK_CLASS =
  "inline-block -my-1 py-1 text-[0.8125rem] font-medium text-fg/90 underline decoration-fg/30 decoration-[1px] underline-offset-[3px] transition-colors duration-150 hover:text-accent hover:decoration-accent focus-visible:text-accent focus-visible:decoration-accent";

export default function StatsStrip({ items }: { items: StatItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const openedViaHoverRef = useRef<number | null>(null);
  const highlightTimersRef = useRef<Map<HTMLElement, number>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openPopover = useCallback(
    (index: number) => {
      clearCloseTimer();
      setOpenIndex(index);
    },
    [clearCloseTimer],
  );

  const scheduleClose = useCallback(
    (index: number) => {
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        setOpenIndex((current) => (current === index ? null : current));
        closeTimerRef.current = null;
      }, 120);
    },
    [clearCloseTimer],
  );

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    openedViaHoverRef.current = null;
    setOpenIndex(null);
  }, [clearCloseTimer]);

  const handleAnchorNavigate = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!/^#[a-z0-9-]+$/i.test(href)) {
        closeImmediately();
        return;
      }

      const target = document.getElementById(href.slice(1));
      if (!target) {
        closeImmediately();
        return;
      }

      event.preventDefault();
      closeImmediately();

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });

      if (window.location.hash !== href) {
        window.history.replaceState(null, "", href);
      }

      target.focus({ preventScroll: true });

      if (!prefersReducedMotion) {
        const existingTimer = highlightTimersRef.current.get(target);
        if (existingTimer !== undefined) {
          window.clearTimeout(existingTimer);
        }
        target.classList.remove("experience-highlight");
        void target.offsetWidth;
        target.classList.add("experience-highlight");

        const timer = window.setTimeout(() => {
          target.classList.remove("experience-highlight");
          highlightTimersRef.current.delete(target);
        }, 1900);
        highlightTimersRef.current.set(target, timer);
      }
    },
    [closeImmediately],
  );

  useEffect(() => {
    const highlightTimers = highlightTimersRef.current;
    return () => {
      clearCloseTimer();
      highlightTimers.forEach((timer, element) => {
        window.clearTimeout(timer);
        element.classList.remove("experience-highlight");
      });
      highlightTimers.clear();
    };
  }, [clearCloseTimer]);

  useEffect(() => {
    if (openIndex === null) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeImmediately();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeImmediately();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openIndex, closeImmediately]);

  return (
    <div
      ref={containerRef}
      className="relative z-20 before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-line sm:before:inset-x-0"
    >
      <div className="mx-auto max-w-[60rem] px-6 sm:px-10">
        <dl className="grid grid-cols-1 gap-x-8 gap-y-7 py-10 sm:grid-cols-3">
          {items.map((stat, index) => {
            const hasPopover = Boolean(stat.popover);
            const isOpen = hasPopover && openIndex === index;
            const popoverId = `${baseId}-stat-${index}`;
            const isLast = index === items.length - 1;

            const alignClasses = isLast
              ? "left-0 origin-top-left sm:left-auto sm:right-0 sm:origin-top-right lg:left-0 lg:right-auto lg:origin-top-left"
              : "left-0 origin-top-left";

            const widthClass = isLast
              ? "w-[min(19.5rem,calc(100vw-3rem))]"
              : "w-[min(20.5rem,calc(100vw-3rem))]";

            return (
              <div
                key={stat.label}
                className={`relative border-t border-line pt-4 ${
                  isOpen ? "z-30" : "z-0"
                }`}
                onBlur={
                  hasPopover
                    ? (event) => {
                        if (
                          !event.currentTarget.contains(
                            event.relatedTarget as Node | null,
                          )
                        ) {
                          setOpenIndex((current) =>
                            current === index ? null : current,
                          );
                        }
                      }
                    : undefined
                }
              >
                <Reveal>
                  <dt className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                    {stat.label}
                  </dt>

                  <dd className="mt-2.5">
                    {stat.popover ? (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={popoverId}
                        onFocus={() => openPopover(index)}
                        onPointerEnter={(event) => {
                          if (event.pointerType === "mouse") {
                            openedViaHoverRef.current = index;
                            openPopover(index);
                          }
                        }}
                        onPointerLeave={(event) => {
                          if (event.pointerType === "mouse") {
                            openedViaHoverRef.current = null;
                            scheduleClose(index);
                          }
                        }}
                        onClick={() => {
                          if (
                            openIndex === index &&
                            openedViaHoverRef.current === index
                          ) {
                            openedViaHoverRef.current = null;
                            return;
                          }
                          openedViaHoverRef.current = null;
                          clearCloseTimer();
                          setOpenIndex((current) =>
                            current === index ? null : index,
                          );
                        }}
                        className={`group/stat relative inline-flex cursor-pointer items-baseline pb-1 font-display text-3xl leading-none tracking-tight transition-colors duration-200 ${
                          isOpen ? "text-accent" : "text-fg hover:text-accent"
                        }`}
                      >
                        <span>{stat.value}</span>
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 bottom-0 border-b border-dashed transition-opacity duration-200 ${
                            isOpen
                              ? "border-accent/40 opacity-0"
                              : "border-fg/35 opacity-100 group-hover/stat:opacity-0"
                          }`}
                        />
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                            isOpen
                              ? "scale-x-100"
                              : "scale-x-0 group-hover/stat:scale-x-100"
                          }`}
                        />
                      </button>
                    ) : (
                      <span className="inline-block pb-1 font-display text-3xl leading-none tracking-tight">
                        {stat.value}
                      </span>
                    )}
                  </dd>
                </Reveal>

                {stat.popover ? (
                  <div
                    id={popoverId}
                    role="region"
                    aria-label={stat.popover.heading}
                    aria-hidden={!isOpen}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") {
                        openPopover(index);
                      }
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType === "mouse") {
                        scheduleClose(index);
                      }
                    }}
                    className={`absolute top-full z-40 pt-2.5 ${alignClasses} ${widthClass} transition-[opacity,transform,visibility] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                      isOpen
                        ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none invisible translate-y-2 scale-[0.96] opacity-0"
                    }`}
                  >
                    <div className="rounded-2xl border border-line bg-bg/95 p-4 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(23,21,15,0.16)] dark:shadow-[0_22px_50px_-12px_rgba(0,0,0,0.72)]">
                      <div className="flex items-center justify-between gap-3 border-b border-line pb-2.5">
                        <span className="flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-accent"
                          />
                          {stat.popover.heading}
                        </span>
                        <span className="font-mono text-[0.625rem] tracking-[0.1em] text-accent">
                          {stat.value}
                        </span>
                      </div>

                      <ul className="mt-2 divide-y divide-line/70">
                        {stat.popover.items.map((detail, itemIdx) => (
                          <li
                            key={detail.name}
                            style={{
                              transitionDelay: isOpen
                                ? `${35 + itemIdx * 28}ms`
                                : "0ms",
                            }}
                            className={`flex justify-between gap-3 py-2 first:pt-0.5 last:pb-0.5 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                              detail.tech ? "items-center" : "items-baseline"
                            } ${
                              isOpen
                                ? "translate-y-0 opacity-100"
                                : "translate-y-1.5 opacity-0"
                            }`}
                          >
                            {detail.links ? (
                              <span className="min-w-0 text-[0.8125rem] font-medium text-fg/90">
                                {detail.links.map((itemLink, linkIdx) => (
                                  <Fragment key={itemLink.label}>
                                    {linkIdx > 0 ? (
                                      <span className="mx-1 text-muted font-normal">
                                        &amp;
                                      </span>
                                    ) : null}
                                    <a
                                      href={itemLink.href}
                                      tabIndex={isOpen ? 0 : -1}
                                      onClick={(event) =>
                                        handleAnchorNavigate(
                                          event,
                                          itemLink.href,
                                        )
                                      }
                                      className={APP_LINK_CLASS}
                                    >
                                      {itemLink.label}
                                    </a>
                                  </Fragment>
                                ))}
                              </span>
                            ) : detail.href ? (
                              <a
                                href={detail.href}
                                tabIndex={isOpen ? 0 : -1}
                                onClick={(event) =>
                                  handleAnchorNavigate(event, detail.href!)
                                }
                                className={`min-w-0 ${APP_LINK_CLASS}`}
                              >
                                {detail.name}
                              </a>
                            ) : (
                              <span className="text-[0.8125rem] font-medium text-fg/90">
                                {detail.name}
                              </span>
                            )}

                            {detail.tech ? (
                              <TechStackLogo tech={detail.tech} />
                            ) : detail.meta ? (
                              <span className="shrink-0 font-mono text-[0.625rem] tracking-[0.04em] text-muted">
                                {detail.meta}
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ul>

                      {stat.popover.footer ? (
                        <div className="mt-2.5 border-t border-line pt-2.5">
                          {stat.popover.footer.href ? (
                            <Link
                              href={stat.popover.footer.href}
                              tabIndex={isOpen ? 0 : -1}
                              onClick={closeImmediately}
                              className="group/link flex items-center justify-between font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted transition-colors hover:text-accent"
                            >
                              <span>{stat.popover.footer.label}</span>
                              <span
                                aria-hidden="true"
                                className="transition-transform duration-200 group-hover/link:translate-x-0.5"
                              >
                                →
                              </span>
                            </Link>
                          ) : (
                            <span className="font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted">
                              {stat.popover.footer.label}
                            </span>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}
