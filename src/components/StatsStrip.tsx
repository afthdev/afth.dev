"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import type { StatItem } from "@/data/site";

export default function StatsStrip({ items }: { items: StatItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const openedViaHoverRef = useRef<number | null>(null);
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

  useEffect(() => {
    return () => clearCloseTimer();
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
              : "w-[min(22rem,calc(100vw-3rem))]";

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
                    <div className="overflow-hidden rounded-2xl border border-line bg-bg/95 p-4 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(23,21,15,0.16)] dark:shadow-[0_22px_50px_-12px_rgba(0,0,0,0.72)]">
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
                            className={`flex items-baseline justify-between gap-3 py-2 first:pt-0.5 last:pb-0.5 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                              isOpen
                                ? "translate-y-0 opacity-100"
                                : "translate-y-1.5 opacity-0"
                            }`}
                          >
                            <span className="text-[0.8125rem] font-medium text-fg/90">
                              {detail.name}
                            </span>
                            {detail.meta ? (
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
